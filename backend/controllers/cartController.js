const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { assertAvailable } = require('../utils/couponRedemption');
const asyncHandler = require('../utils/asyncHandler');
const { availableStock } = require('../utils/productInventory');

const GIFT_WRAP_FEE = 30;
const itemUnitPrice = (item) => Number(item?.product?.price || item?.price || 0);
const calcTotals = (items, coupon = null) => {
  const itemsSubtotal = items.reduce((s, i) => s + itemUnitPrice(i) * i.quantity, 0);
  const giftWrapFee = items.reduce((s, i) => s + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0);
  const subtotal = itemsSubtotal + giftWrapFee;
  let discount = 0;
  if (coupon) {
    discount = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(discount, subtotal);
  }
  const shipping = 0;
  const total = Math.max(0, subtotal - discount + shipping);
  return { subtotal, giftWrapFee, discount, shipping, total, couponCode: coupon?.code || '' };
};

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product').populate('coupon');
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return Cart.findById(cart._id).populate('items.product').populate('coupon');
}

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: { cart, totals: calcTotals(cart.items, cart.coupon) } });
});

exports.addItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, color = '', personalization = {}, giftWrap = false, greetingCard = false, message = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');
  const selectedColor = String(color || '').trim();
  const resolvedColor = selectedColor || product.colors?.[0] || '';
  if (selectedColor && product.colors?.length && !product.colors.includes(selectedColor)) throw new ApiError(400, 'Invalid color selection');
  const qty = Math.max(1, Number(quantity || 1));
  if (availableStock(product) < qty) throw new ApiError(400, 'Insufficient stock');
  const cart = await getOrCreateCart(req.user._id);
  const key = JSON.stringify({ productId, color: resolvedColor, personalization, giftWrap, greetingCard, message });
  const existing = cart.items.find((i) => JSON.stringify({ productId: i.product._id.toString(), color: i.color || '', personalization: Object.fromEntries(i.personalization || []), giftWrap: i.giftWrap, greetingCard: i.greetingCard, message: i.message || '' }) === key);
  if (existing) {
    if (availableStock(product) < existing.quantity + qty) throw new ApiError(400, 'Insufficient stock');
    existing.quantity = existing.quantity + qty;
  } else cart.items.push({ product: productId, quantity: qty, color: resolvedColor, personalization, giftWrap, greetingCard, message });
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, populated.coupon) } });
});

exports.updateItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, 'Cart item not found');
  const product = await Product.findById(item.product);
  if (quantity < 1) item.deleteOne();
  else {
    const qty = Number(quantity);
    if (availableStock(product) < qty) throw new ApiError(400, 'Insufficient stock');
    item.quantity = qty;
  }
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, populated.coupon) } });
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (item) item.deleteOne();
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, populated.coupon) } });
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = []; cart.coupon = null; await cart.save();
  res.json({ success: true, data: { cart, totals: calcTotals([]) } });
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code, customerPhone } = req.body;
  const Coupon = require('../models/Coupon');
  const cart = await getOrCreateCart(req.user._id);
  if (!cart.items.length) throw new ApiError(400, 'Cart is empty');
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase().trim(), isActive: true });
  if (!coupon) throw new ApiError(404, 'Invalid coupon code');
  if (customerPhone) await assertAvailable(coupon._id, customerPhone);
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon has expired');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
  const subtotal = cart.items.reduce((s, i) => s + itemUnitPrice(i) * i.quantity + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0);
  if (subtotal < (coupon.minPurchase || 0)) throw new ApiError(400, `Minimum purchase is Rs. ${coupon.minPurchase}`);
  cart.coupon = coupon._id;
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, populated.coupon) } });
});

exports.removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.coupon = null;
  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product').populate('coupon');
  res.json({ success: true, data: { cart: populated, totals: calcTotals(populated.items, null) } });
});
