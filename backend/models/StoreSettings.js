const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'default' },
  storeName: { type: String, default: 'DKS Gifts' },
  logo: String, contactEmail: String, contactPhone: String, address: String, currency: { type: String, default: 'INR' },
  socialLinks: { instagram: String, facebook: String, youtube: String },
  shipping: { standardFee: { type: Number, default: 0 }, freeAbove: { type: Number, default: 999 }, estimatedDelivery: { type: String, default: '3-5 business days' } },
  taxPercent: { type: Number, default: 0 },
  payment: { razorpayEnabled: { type: Boolean, default: false }, methods: { type: [String], default: ['razorpay'] } },
  notifications: {
    soundEnabled: { type: Boolean, default: false },
    newOrder: {
      enabled: { type: Boolean, default: true },
      soundUrl: { type: String, default: '' },
      soundPublicId: { type: String, default: '' },
      soundFolder: { type: String, default: '' },
    },
    other: {
      enabled: { type: Boolean, default: false },
      soundUrl: { type: String, default: '' },
      soundPublicId: { type: String, default: '' },
      soundFolder: { type: String, default: '' },
    },
    // legacy fields kept for backward compatibility
    soundUrl: { type: String, default: '' },
    soundPublicId: { type: String, default: '' },
    soundFolder: { type: String, default: '' },
    newOrderSound: { type: Boolean, default: true },
    orderStatusSound: { type: Boolean, default: false },
  },
  policies: { privacy: String, terms: String, cancellation: String, returns: String, refund: String },
}, { timestamps: true });
module.exports = mongoose.model('StoreSettings', schema);
