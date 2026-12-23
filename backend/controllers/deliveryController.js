const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const DeliveryPricing = require('../models/DeliveryPricing');
const { states, calculateDelivery } = require('../utils/deliveryPricing');

const adminItems = async () => {
  const stored = await DeliveryPricing.find().lean();
  const byState = new Map(stored.map((item) => [item.state, item]));
  return states.map((state) => byState.get(state) || { state, configured: false, isActive: false });
};

exports.listStates = asyncHandler(async (_req, res) => res.json({ success: true, data: { states } }));
exports.getPricing = asyncHandler(async (req, res) => {
  const state = decodeURIComponent(req.params.state);
  if (!states.includes(state)) throw new ApiError(400, 'Invalid Indian state or Union Territory');
  const item = await DeliveryPricing.findOne({ state }).lean();
  res.json({ success: true, data: { item: item || null } });
});
exports.calculate = asyncHandler(async (req, res) => {
  const { state, items: requestedItems = [] } = req.body || {};
  if (!Array.isArray(requestedItems) || !requestedItems.length) throw new ApiError(400, 'Cart is empty');
  const Product = require('../models/Product');
  const ids = requestedItems.map((item) => item.productId || item.product?._id);
  if (ids.some((id) => !id)) throw new ApiError(400, 'Invalid cart products');
  const products = await Product.find({ _id: { $in: ids }, isActive: true }).select('name price');
  const byId = new Map(products.map((product) => [String(product._id), product]));
  let subtotal = 0;
  for (const item of requestedItems) {
    const product = byId.get(String(item.productId || item.product?._id));
    if (!product) throw new ApiError(400, 'A cart item is unavailable');
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, 'Invalid quantity');
    subtotal += Number(product.price || 0) * qty + (item.giftWrap ? 30 * qty : 0);
  }
  const result = await calculateDelivery(state, subtotal);
  res.json({ success: true, data: { deliveryCharge: result.charge, freeDelivery: result.free } });
});
exports.adminList = asyncHandler(async (_req, res) => res.json({ success: true, data: { items: await adminItems() } }));
exports.adminSave = asyncHandler(async (req, res) => {
  const entries = Array.isArray(req.body?.items) ? req.body.items : [req.body];
  if (!entries.length) throw new ApiError(400, 'Provide at least one state pricing record');
  const result = [];
  for (const entry of entries) {
    const state = String(entry.state || '').trim();
    if (!states.includes(state)) throw new ApiError(400, `Invalid state: ${state || '(empty)'}`);
    if (entry.deliveryCharge === undefined || entry.deliveryCharge === null || entry.deliveryCharge === '') throw new ApiError(400, 'Delivery charge is required');
    const deliveryCharge = Number(entry.deliveryCharge);
    if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) throw new ApiError(400, 'Delivery charge must be a valid non-negative amount');
    let freeDeliveryAbove = null;
    if (entry.freeDeliveryAbove !== undefined && entry.freeDeliveryAbove !== null && entry.freeDeliveryAbove !== '') {
      freeDeliveryAbove = Number(entry.freeDeliveryAbove);
      if (!Number.isFinite(freeDeliveryAbove) || freeDeliveryAbove < 0) throw new ApiError(400, 'Free delivery amount must be a valid non-negative amount');
    }
    if (typeof entry.isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false');
    result.push(await DeliveryPricing.findOneAndUpdate({ state }, { $set: { state, deliveryCharge, freeDeliveryAbove, isActive: entry.isActive } }, { upsert: true, new: true, runValidators: true }));
  }
  res.json({ success: true, data: { items: result } });
});
exports.adminUpdateById = asyncHandler(async (req, res) => {
  const item = await DeliveryPricing.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Delivery pricing record not found');
  req.body.state = item.state;
  return exports.adminSave(req, res);
});
