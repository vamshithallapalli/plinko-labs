const mongoose = require('mongoose');

const RoundSchema = new mongoose.Schema({
  nonce: { type: String, required: true },
  commitHex: { type: String, required: true },
  serverSeed: { type: String }, // revealed later
  clientSeed: { type: String },
  combinedSeed: { type: String },
  pegMapHash: { type: String },
  dropColumn: Number,
  rows: { type: Number, default: 12 },
  binIndex: Number,
  payoutMultiplier: Number,
  betCents: Number,
  pathJson: { type: Array },
  status: { type: String, enum: ['CREATED','STARTED','REVEALED'], default: 'CREATED' },
  createdAt: { type: Date, default: Date.now },
  revealedAt: { type: Date }
});

module.exports = mongoose.model('Round', RoundSchema);
