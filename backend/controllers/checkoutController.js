const asyncHandler = require('../utils/asyncHandler');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/ApiError');
const { assertAvailable } = require('../utils/couponRedemption');
const { availableStock, unitPrice } = require('../utils/productInventory');
const { calculateDelivery } = require('../utils/deliveryPricing');

const GIFT_WRAP_FEE = 30;
const itemUnitPrice = (item) => unitPrice(item?.product, item?.color);
const calcTotals = (items, coupon = null, shipping = 0) => {
  const itemsSubtotal = items.reduce((s, i) => s + itemUnitPrice(i) * i.quantity, 0);
  const giftWrapFee = items.reduce((s, i) => s + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0);
  const subtotal = itemsSubtotal + giftWrapFee;
  let discount = 0;
  if (coupon) {
    discount = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(discount, subtotal);
  }
  const total = Math.max(0, subtotal - discount + shipping);
  return { subtotal, giftWrapFee, discount, shipping, total, couponCode: coupon?.code || '' };
};

const buildBuyNowCart = async (buyNowItem = {}) => {
  const productId = buyNowItem.productId || buyNowItem.product?._id || buyNowItem.product?.id;
  const qty = Math.max(1, Number(buyNowItem.quantity || 1));
  const product = await require('../models/Product').findById(productId);
  if (!product || !product.isActive) throw new ApiError(400, 'Product unavailable');
  if (availableStock(product) < qty) throw new ApiError(400, `Insufficient stock for ${product.name}`);
  const couponCode = String(buyNowItem.couponCode || '').trim().toUpperCase();
  const coupon = couponCode ? await Coupon.findOne({ code: couponCode, isActive: true }) : null;
  if (couponCode && !coupon) throw new ApiError(400, 'Invalid coupon code');
  if (coupon?.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon expired');
  if (coupon?.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
  const subtotal = unitPrice(product, buyNowItem.color) * qty + (buyNowItem.giftWrap ? GIFT_WRAP_FEE * qty : 0);
  if (coupon && subtotal < (coupon.minPurchase || 0)) throw new ApiError(400, `Minimum purchase is Rs. ${coupon.minPurchase}`);
  return {
    items: [{
      _id: String(product._id),
      product,
      quantity: qty,
      color: buyNowItem.color || '',
      personalization: buyNowItem.personalization || {},
      giftWrap: !!buyNowItem.giftWrap,
      greetingCard: !!buyNowItem.greetingCard,
      message: buyNowItem.message || '',
    }],
    coupon,
  };
};

exports.getSummary = asyncHandler(async (req, res) => {
  const state = String(req.query.state || '');
  if (req.body?.buyNowItem || req.query?.buyNowItem) {
    const buyNowItem = req.body?.buyNowItem || JSON.parse(req.query.buyNowItem);
    const cart = await buildBuyNowCart(buyNowItem);
    const delivery = state ? await calculateDelivery(state, calcTotals(cart.items).subtotal) : { charge: 0 };
    return res.json({ success: true, data: { cart, totals: calcTotals(cart.items, cart.coupon, delivery.charge), delivery: { configured: !!state, charge: delivery.charge, free: !!delivery.free }, mode: 'buynow' } });
  }
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product').populate('coupon');
  if (!cart) return res.json({ success: true, data: { items: [], totals: calcTotals([]), delivery: { configured: false, charge: 0 } } });
  for (const item of cart.items) {
    if (!item.product || availableStock(item.product) < item.quantity) throw new ApiError(400, `Stock issue for ${item.product?.name || 'an item'}`);
  }
  const delivery = state ? await calculateDelivery(state, calcTotals(cart.items).subtotal) : { charge: 0 };
  res.json({ success: true, data: { cart, totals: calcTotals(cart.items, cart.coupon, delivery.charge), delivery: { configured: !!state, charge: delivery.charge, free: !!delivery.free } } });
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code, buyNowItem, customerPhone } = req.body;
  let cart;
  if (buyNowItem) cart = await buildBuyNowCart(buyNowItem);
  else cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');
  const coupon = await Coupon.findOne({ code: String(code||'').toUpperCase(), isActive: true });
  if (!coupon) throw new ApiError(404, 'Invalid coupon');
  if (customerPhone) await assertAvailable(coupon._id, customerPhone);
  if (coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon expired');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
  const subtotal = cart.items.reduce((s, i) => s + itemUnitPrice(i) * i.quantity + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0);
  if (subtotal < coupon.minPurchase) throw new ApiError(400, `Minimum purchase is Rs. ${coupon.minPurchase}`);
  if (buyNowItem) return res.json({ success: true, data: { cart: { ...cart, coupon }, totals: calcTotals(cart.items, coupon), mode: 'buynow' } });
  cart.coupon = coupon._id; await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, coupon) } });
});
