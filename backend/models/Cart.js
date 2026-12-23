const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  color: { type: String, default: '' },
  personalization: { type: Map, of: String, default: {} },
  giftWrap: { type: Boolean, default: false },
  greetingCard: { type: Boolean, default: false },
  message: { type: String, default: '' },
}, { _id: true });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true, index: true },
  sessionId: { type: String, index: true, sparse: true },
  items: [cartItemSchema],
  coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
