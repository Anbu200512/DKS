const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Order = require('../models/Order');
const { restoreOrderInventory } = require('../utils/productInventory');
const Product = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');

exports.myOrders = asyncHandler(async (req, res) => {
  const items = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).populate('payment');
  res.json({ success: true, data: { items } });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('payment').populate('items.product', 'name slug images sku');
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ success: true, data: { order } });
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status !== 'Pending') throw new ApiError(400, 'Only pending orders can be cancelled here. Please contact support for help with a confirmed order.');
  order.status = 'Cancelled';
  order.statusHistory.push({ status: 'Cancelled', note: 'Cancelled by customer' });
  await restoreOrderInventory(Order, Product, InventoryTransaction, order, req.user._id);
  await order.save();
  res.json({ success: true, data: { order } });
});
