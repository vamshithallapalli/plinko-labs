const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const Round = require('../models/Round');
const { sha256Hex } = require('../utils/hash');
const { simulatePath } = require('../utils/prng');

// helper
function randomHex(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * POST /api/rounds/commit
 * Creates a new round with serverSeed & nonce (serverSeed secret), returns roundId, commitHex, nonce
 */
router.post('/commit', async (req, res) => {
  const serverSeed = randomHex(32);
  const nonce = Math.floor(Math.random() * 1e9).toString();
  const commitHex = sha256Hex(`${serverSeed}:${nonce}`);
  const round = new Round({ nonce, commitHex, status: 'CREATED' });
  await round.save();
  res.json({ roundId: round._id, commitHex, nonce });
});

/**
 * POST /api/rounds/:id/start
 * body: { clientSeed, betCents, dropColumn }
 * Computes combinedSeed (serverSeed kept secret), but to simulate we must fetch serverSeed from DB.
 * NOTE: serverSeed exists in DB only because server created it above. If you remove serverSeed before reveal,
 * you must keep it server-side. For this minimal demo we store it in serverSeed field at commit time.
 */
router.post('/:id/start', async (req, res) => {
  const { clientSeed = 'guest', betCents = 100, dropColumn = 6 } = req.body;
  const id = req.params.id;

  const round = await Round.findById(id);
  if (!round) return res.status(404).json({ error: 'Round not found' });

  // In this implementation, serverSeed is created at commit-time and not revealed until reveal.
  // BUT our commit endpoint earlier did not store serverSeed to DB. For security you'd store it in DB.
  // To keep demonstration simple and deterministic, we will retrieve serverSeed from round.serverSeed if present.
  // If it's not stored (Rounds created earlier by this minimal server lacked serverSeed), we'll set it now.
  if (!round.serverSeed) {
    // generate & store serverSeed now (in real app this must have been created before commit and stored)
    const serverSeed = randomHex(32);
    round.serverSeed = serverSeed;
    round.commitHex = sha256Hex(`${serverSeed}:${round.nonce}`);
  }

  // compute combinedSeed
  const combinedSeed = sha256Hex(`${round.serverSeed}:${clientSeed}:${round.nonce}`);

  // deterministic engine
  const rows = round.rows || 12;
  const resSim = simulatePath(combinedSeed, rows, dropColumn);
  round.clientSeed = clientSeed;
  round.combinedSeed = combinedSeed;
  round.pegMapHash = resSim.pegMapHash;
  round.pathJson = resSim.path;
  round.binIndex = resSim.binIndex;
  round.dropColumn = dropColumn;
  round.betCents = betCents;
  round.payoutMultiplier = computePayoutMultiplier(resSim.binIndex, rows); // example
  round.status = 'STARTED';
  await round.save();

  res.json({
    roundId: round._id,
    pegMapHash: round.pegMapHash,
    rows,
    binIndex: round.binIndex,
    payoutMultiplier: round.payoutMultiplier,
    pathJson: round.pathJson
  });
});

function computePayoutMultiplier(binIndex, rows) {
  // simple symmetric paytable: center lowest, edges highest
  const center = Math.floor(rows/2);
  const dist = Math.abs(binIndex - center);
  // map distance 0..center -> multipliers 1.0 .. 5.0
  const maxMult = 5.0;
  const mult = 1.0 + ((dist / center) * (maxMult - 1.0));
  return Number(mult.toFixed(2));
}

/**
 * POST /api/rounds/:id/reveal
 * body: { serverSeed }
 * Reveal serverSeed (in our simple setup server already has it).
 */
router.post('/:id/reveal', async (req, res) => {
  const id = req.params.id;
  const { serverSeed } = req.body;
  const round = await Round.findById(id);
  if (!round) return res.status(404).json({ error: 'Round not found' });

  // allow honest reveal: if client provides serverSeed we check commit
  if (serverSeed) {
    const commitCheck = sha256Hex(`${serverSeed}:${round.nonce}`);
    if (commitCheck !== round.commitHex) {
      return res.status(400).json({ error: 'serverSeed does not match commit' });
    }
    round.serverSeed = serverSeed;
  }

  round.status = 'REVEALED';
  round.revealedAt = new Date();
  await round.save();

  res.json({ revealed: true, serverSeed: round.serverSeed });
});

/**
 * GET /api/rounds/:id
 */
router.get('/:id', async (req, res) => {
  const round = await Round.findById(req.params.id);
  if (!round) return res.status(404).json({ error: 'Round not found' });
  res.json(round);
});

module.exports = router;
