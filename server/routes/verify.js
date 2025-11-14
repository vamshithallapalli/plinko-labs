const express = require('express');
const router = express.Router();

const { sha256Hex } = require('../utils/hash');
const { simulatePath } = require('../utils/prng');
const Round = require('../models/Round');

/**
 * GET /api/verify?serverSeed=...&clientSeed=...&nonce=...&dropColumn=6
 * Recompute commitHex, combinedSeed, pegMapHash, binIndex
 */
router.get('/', async (req, res) => {
  const { serverSeed, clientSeed = '', nonce, dropColumn = 6, roundId } = req.query;
  if (!serverSeed || !nonce) {
    return res.status(400).json({ error: 'serverSeed and nonce required' });
  }
  const commitHex = sha256Hex(`${serverSeed}:${nonce}`);
  const combinedSeed = sha256Hex(`${serverSeed}:${clientSeed}:${nonce}`);

  const rows = 12;
  const sim = simulatePath(combinedSeed, rows, Number(dropColumn));
  const result = {
    commitHex, combinedSeed, pegMapHash: sim.pegMapHash, binIndex: sim.binIndex, path: sim.path
  };

  if (roundId) {
    const round = await Round.findById(roundId);
    if (round) {
      const match = (round.commitHex === commitHex) && (round.pegMapHash === sim.pegMapHash) && (round.binIndex === sim.binIndex);
      result.match = match;
      result.recorded = round;
    }
  }

  res.json(result);
});

module.exports = router;
