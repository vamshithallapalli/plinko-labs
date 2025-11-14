// Deterministic PRNG functions and engine.
// We'll implement mulberry32 for ease, and also a xorshift32 initializer for parity with spec if needed.

const { sha256Hex } = require('./hash');

function hexToUint32Seed(hexStr) {
  // use first 8 hex chars as 32-bit big-endian integer
  const first8 = hexStr.slice(0, 8);
  return parseInt(first8, 16) >>> 0;
}

function mulberry32(a) {
  let t = a >>> 0;
  return function() {
    t |= 0;
    t = (t + 0x6D2B79F5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function generatePegMap(rand, rows = 12) {
  // pegMap[r] is array of length r+1 with leftBias rounded to 6 dp
  const pegMap = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let p = 0; p <= r; p++) {
      const raw = 0.5 + (rand() - 0.5) * 0.2; // range ~[0.4,0.6]
      row.push(Number(raw.toFixed(6)));
    }
    pegMap.push(row);
  }
  return pegMap;
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function simulatePath(combinedSeedHex, rows = 12, dropColumn = Math.floor(rows/2)) {
  // seed PRNG from combinedSeed
  const seedInt = hexToUint32Seed(combinedSeedHex);
  const rand = mulberry32(seedInt);

  // 1) generate peg map
  const pegMap = generatePegMap(rand, rows);

  // 2) compute pegMapHash
  const pegMapJson = JSON.stringify(pegMap);
  const pegMapHash = sha256Hex(pegMapJson);

  // 3) path decisions
  let pos = 0;
  const path = [];
  const adj = (dropColumn - Math.floor(rows/2)) * 0.01;

  for (let r = 0; r < rows; r++) {
    const pegIndex = Math.min(pos, r);
    const leftBias = pegMap[r][pegIndex];
    const biasPrime = clamp(leftBias + adj, 0, 1);
    const rnd = rand();
    const chooseLeft = rnd < biasPrime;
    path.push({ row: r, pegIndex, leftBias, biasPrime, rnd: Number(rnd.toFixed(10)), chooseLeft });
    if (!chooseLeft) pos += 1; // Right increments pos
  }

  const binIndex = pos; // final bin
  return { pegMap, pegMapHash, path, binIndex };
}

module.exports = { mulberry32, hexToUint32Seed, generatePegMap, simulatePath };
