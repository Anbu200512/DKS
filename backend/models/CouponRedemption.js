const mongoose = require('mongoose');

const couponRedemptionSchema = new mongoose.Schema({
  coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', required: true },
  mobile: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'redeemed'], default: 'pending' },
  checkoutRef: { type: String, required: true },
  expiresAt: { type: Date },
}, { timestamps: true });

couponRedemptionSchema.index({ coupon: 1, mobile: 1 }, { unique: true });
couponRedemptionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('CouponRedemption', couponRedemptionSchema);
