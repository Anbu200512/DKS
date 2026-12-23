const CouponRedemption = require('../models/CouponRedemption');
const Coupon = require('../models/Coupon');
const ApiError = require('./ApiError');

const normalizeMobile = (value = '') => String(value).replace(/\D/g, '').slice(-10);

const assertAvailable = async (couponId, mobile) => {
  const normalized = normalizeMobile(mobile);
  if (!/^\d{10}$/.test(normalized)) throw new ApiError(400, 'Enter a valid contact mobile number to use this coupon');
  const existing = await CouponRedemption.findOne({ coupon: couponId, mobile: normalized });
  if (existing?.status === 'redeemed') throw new ApiError(400, 'This coupon has already been used with this mobile number');
  if (existing?.status === 'pending' && existing.expiresAt > new Date()) throw new ApiError(400, 'This coupon is currently being used in another checkout. Please try again shortly');
  return normalized;
};

const reserve = async ({ couponId, mobile, userId, checkoutRef }) => {
  const normalized = await assertAvailable(couponId, mobile);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);
  const existing = await CouponRedemption.findOne({ coupon: couponId, mobile: normalized });
  if (existing) {
    const updated = await CouponRedemption.findOneAndUpdate(
      { _id: existing._id, status: 'pending', expiresAt: { $lte: now } },
      { $set: { user: userId, checkoutRef, expiresAt } },
      { returnDocument: 'after' },
    );
    if (updated) return normalized;
    throw new ApiError(400, 'This coupon is already redeemed or reserved for this mobile number');
  }

  try {
    await CouponRedemption.create({ coupon: couponId, mobile: normalized, user: userId, checkoutRef, status: 'pending', expiresAt });
    return normalized;
  } catch (error) {
    if (error.code === 11000) throw new ApiError(400, 'This coupon is already redeemed or reserved for this mobile number');
    throw error;
  }
};

const redeem = async ({ couponId, mobile, checkoutRef }) => {
  const normalized = normalizeMobile(mobile);
  const result = await CouponRedemption.updateOne(
    { coupon: couponId, mobile: normalized, checkoutRef, status: 'pending' },
    { $set: { status: 'redeemed' }, $unset: { expiresAt: 1 } },
  );
  if (result.modifiedCount) await Coupon.updateOne({ _id: couponId }, { $inc: { usedCount: 1 } });
};

const release = async ({ couponId, mobile, checkoutRef }) => {
  await CouponRedemption.updateOne(
    { coupon: couponId, mobile: normalizeMobile(mobile), checkoutRef, status: 'pending' },
    { $set: { expiresAt: new Date(0) } },
  );
};

module.exports = { normalizeMobile, assertAvailable, reserve, redeem, release };
