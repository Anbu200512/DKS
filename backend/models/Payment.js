const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', index: true },
  provider: { type: String, default: 'razorpay' },
  razorpayOrderId: { type: String, index: true },
  razorpayPaymentId: { type: String, index: true },
  razorpaySignature: String,
  amount: Number,
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['created','authorized','captured','failed'], default: 'created', index: true },
  method: String,
  notes: { type: Map, of: String },
  raw: { type: Object },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
