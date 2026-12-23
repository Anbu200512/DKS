const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  type: { type: String, required: true, index: true },
  payload: { type: mongoose.Schema.Types.Mixed, required: true },
  status: { type: String, enum: ['pending', 'processing', 'done', 'failed'], default: 'pending', index: true },
  attempts: { type: Number, default: 0 },
  runAt: { type: Date, default: Date.now, index: true },
  lockedAt: Date,
  lastError: String,
}, { timestamps: true });

schema.index({ status: 1, runAt: 1 });
module.exports = mongoose.model('BackgroundJob', schema);
