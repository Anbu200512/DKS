const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Requested','Approved','Rejected','Pickup scheduled','Returned','Refund initiated','Refunded'], default: 'Requested', index: true },
  adminNote: String,
  refundAmount: Number,
  refundReference: String,
  statusHistory: [{ status: String, note: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true });
module.exports = mongoose.model('ReturnRequest', schema);
