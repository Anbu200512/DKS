const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const StoreSettings = require('../models/StoreSettings');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const { createAdminNotification, emitAdminCount } = require('../utils/adminNotifications');
const { sendOrderStatusEmail } = require('../utils/transactionalEmail');
const ReturnRequest = require('../models/ReturnRequest');
const InventoryTransaction = require('../models/InventoryTransaction');
const MarketingCampaign = require('../models/MarketingCampaign');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { restoreOrderInventory } = require('../utils/productInventory');

const slugify = (s='') => s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const ORDER_FLOW = ['Pending','Confirmed','Processing','Packed','Shipped','Out for Delivery','Delivered'];
const canTransition = (from, to) => {
  if (from === to) return true;
  if (to === 'Cancelled') return !['Delivered', 'Cancelled', 'Refunded'].includes(from);
  const a = ORDER_FLOW.indexOf(from), b = ORDER_FLOW.indexOf(to);
  return a !== -1 && b === a + 1;
};

const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const endOfDay = (d) => { const x = new Date(d); x.setHours(23,59,59,999); return x; };
const pctChange = (current, previous) => previous ? ((current - previous) / previous) * 100 : (current ? 100 : 0);

const resolveRange = (query = {}) => {
  const range = String(query.range || '30d');
  const now = new Date();
  let start; let end = endOfDay(now);
  if (range === 'today') start = startOfDay(now);
  else if (range === 'yesterday') { end = endOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)); start = startOfDay(end); }
  else if (range === '7d') start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  else if (range === '30d') start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  else if (range === 'month') start = startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
  else if (range === 'custom' && query.from && query.to) { start = startOfDay(new Date(query.from)); end = endOfDay(new Date(query.to)); }
  else start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  const ms = Math.max(end - start, 86400000);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - ms + 1);
  return { range, start, end, prevStart, prevEnd };
};

const dateFormat = (range) => {
  if (['today', 'yesterday', '7d', '30d'].includes(range)) return { y: { $year: '$createdAt' }, m: { $month: '$createdAt' }, d: { $dayOfMonth: '$createdAt' } };
  return { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } };
};
const dateLabel = (id, range) => ['today', 'yesterday', '7d', '30d'].includes(range) ? `${id.d}/${id.m}` : `${id.m}/${id.y}`;

exports.getOverview = asyncHandler(async (req, res) => {
  const { range, start, end, prevStart, prevEnd } = resolveRange(req.query);
  const fmt = dateFormat(range);
  const curMatch = { createdAt: { $gte: start, $lte: end } };
  const prevMatch = { createdAt: { $gte: prevStart, $lte: prevEnd } };
  const paidMatch = { ...curMatch, status: { $nin: ['Cancelled'] } };
  const prevPaidMatch = { ...prevMatch, status: { $nin: ['Cancelled'] } };

  const [curRev, prevRev, curOrders, prevOrders, curCustomers, prevCustomers, totalProducts, lowStockCount, recentOrders, topProducts, catSales, salesSeries, lowStockItems, recentCustomers, orderStatusCounts, recentPayments, recentReturns, recentStock, newOrders] = await Promise.all([
    Order.aggregate([{ $match: paidMatch }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([{ $match: prevPaidMatch }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.countDocuments(curMatch),
    Order.countDocuments(prevMatch),
    User.countDocuments({ role: 'customer', createdAt: { $gte: start, $lte: end } }),
    User.countDocuments({ role: 'customer', createdAt: { $gte: prevStart, $lte: prevEnd } }),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: true, $expr: { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] } }),
    Order.find(curMatch).sort({ createdAt: -1 }).limit(8).populate('user', 'name email avatar').select('orderNumber total status paymentStatus createdAt items shippingAddress.fullName'),
    Order.aggregate([{ $match: paidMatch }, { $unwind: '$items' }, { $group: { _id: '$items.product', name: { $first: '$items.name' }, image: { $first: '$items.image' }, units: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }, { $sort: { units: -1 } }, { $limit: 5 }, { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } }, { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } }, { $lookup: { from: 'categories', localField: 'product.category', foreignField: '_id', as: 'category' } }, { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } }, { $project: { name: 1, image: 1, units: 1, revenue: 1, stock: '$product.stock', category: '$category.name' } }]),
    Order.aggregate([{ $match: paidMatch }, { $unwind: '$items' }, { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'p' } }, { $unwind: { path: '$p', preserveNullAndEmptyArrays: true } }, { $lookup: { from: 'categories', localField: 'p.category', foreignField: '_id', as: 'c' } }, { $unwind: { path: '$c', preserveNullAndEmptyArrays: true } }, { $group: { _id: { $ifNull: ['$c.name', 'Other Gifts'] }, value: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }, { $sort: { value: -1 } }, { $limit: 8 }]),
    Order.aggregate([{ $match: paidMatch }, { $group: { _id: fmt, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }, { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } }]),
    Product.find({ isActive: true, $expr: { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] } }).select('name stock lowStockThreshold images sku').sort({ stock: 1 }).limit(5),
    User.find({ role: 'customer' }).select('name email avatar createdAt').sort({ createdAt: -1 }).limit(5),
    Order.aggregate([{ $match: curMatch }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Payment.find({ createdAt: { $gte: start, $lte: end }, status: { $in: ['captured', 'paid', 'refunded'] } }).sort({ createdAt: -1 }).limit(4).populate('order', 'orderNumber'),
    ReturnRequest.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: -1 }).limit(4).populate('order', 'orderNumber'),
    InventoryTransaction.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: -1 }).limit(4).populate('product', 'name'),
    Order.find(curMatch).sort({ createdAt: -1 }).limit(4).select('orderNumber createdAt'),
  ]);

  const revenue = curRev[0]?.total || 0;
  const prevRevenue = prevRev[0]?.total || 0;
  const orders = curOrders || 0;
  const prevOrdersCount = prevOrders || 0;
  const newCustomers = curCustomers || 0;
  const prevNewCustomers = prevCustomers || 0;
  const totalCustomers = await User.countDocuments({ role: 'customer' });

  const statusMap = orderStatusCounts.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {});
  const activity = [
    ...newOrders.map((o) => ({ type: 'order', text: `New order ${o.orderNumber} received`, at: o.createdAt })),
    ...recentCustomers.map((u) => ({ type: 'customer', text: `New customer ${u.name} registered`, at: u.createdAt })),
    ...recentStock.map((t) => ({ type: 'stock', text: `Stock updated for ${t.product?.name || 'product'}`, at: t.createdAt })),
    ...recentPayments.map((p) => ({ type: 'payment', text: `Payment ${p.status} for ${p.order?.orderNumber || 'order'}`, at: p.createdAt })),
    ...recentReturns.map((r) => ({ type: 'return', text: `Return ${r.status.toLowerCase()} for ${r.order?.orderNumber || 'order'}`, at: r.createdAt })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8);

  res.json({
    success: true,
    data: {
      adminName: req.user?.name || 'Admin',
      range: { key: range, from: start, to: end },
      stats: {
        totalRevenue: revenue, revenueChange: pctChange(revenue, prevRevenue),
        totalOrders: orders, ordersChange: pctChange(orders, prevOrdersCount),
        totalCustomers, newCustomers, customersChange: pctChange(newCustomers, prevNewCustomers),
        totalProducts, lowStockProducts: lowStockCount,
      },
      salesSeries: salesSeries.map((d) => ({ label: dateLabel(d._id, range), revenue: d.revenue, orders: d.orders })),
      categorySales: catSales,
      recentOrders,
      topProducts,
      lowStockItems,
      recentCustomers,
      orderStatus: { pending: statusMap.Pending || 0, processing: statusMap.Processing || 0, shipped: statusMap.Shipped || 0, delivered: statusMap.Delivered || 0 },
      activity,
    },
  });
});

exports.getAnalytics = asyncHandler(async (req, res) => {
  const { range, start, end } = resolveRange(req.query);
  const fmt = dateFormat(range);
  const match = { createdAt: { $gte: start, $lte: end }, status: { $nin: ['Cancelled'] } };
  const byPeriod = await Order.aggregate([{ $match: match }, { $group: { _id: fmt, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }, { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } }]);
  const salesByCategory = await Order.aggregate([{ $match: match }, { $unwind: '$items' }, { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'product' } }, { $unwind: '$product' }, { $lookup: { from: 'categories', localField: 'product.category', foreignField: '_id', as: 'category' } }, { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } }, { $group: { _id: { $ifNull: ['$category.name', 'Other Gifts'] }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }, { $sort: { revenue: -1 } }, { $limit: 8 }]);
  const topProducts = await Order.aggregate([{ $match: match }, { $unwind: '$items' }, { $group: { _id: '$items.name', qty: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }, { $sort: { qty: -1 } }, { $limit: 8 }]);
  res.json({ success: true, data: { range: { key: range, from: start, to: end }, series: byPeriod.map((d) => ({ label: dateLabel(d._id, range), revenue: d.revenue, orders: d.orders })), salesByCategory, topProducts } });
});

// Products
exports.listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const q = String(req.query.q || '').trim();
  const filter = {};
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchedCategories = await Category.find({ name: rx }).distinct('_id');
    const childCategories = matchedCategories.length ? await Category.find({ parent: { $in: matchedCategories } }).distinct('_id') : [];
    const categoryIds = [...matchedCategories, ...childCategories];
    filter.$or = [{ name: rx }, { slug: rx }, { sku: rx }, { subcategory: rx }, { tags: rx }, ...(categoryIds.length ? [{ category: { $in: categoryIds } }] : [])];
  }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.isActive === 'true') filter.isActive = true;
  if (req.query.isActive === 'false') filter.isActive = false;
  if (req.query.stock === 'low') filter.$expr = { $and: [{ $gt: ['$stock', 0] }, { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] }] };
  if (req.query.stock === 'out') filter.stock = { $lte: 0 };
  if (req.query.stock === 'in') filter.$expr = { $gt: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] };
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, name: { name: 1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, stock_asc: { stock: 1 }, stock_desc: { stock: -1 } };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) || 1, limit } });
});
const normalizeImage = (img) => {
  if (typeof img === 'string') return img.trim() ? { url: img.trim() } : null;
  if (img?.url) return { url: String(img.url), publicId: img.publicId || '', folder: img.folder || '', format: img.format || '' };
  return null;
};
const normalizeImages = (images = []) => (Array.isArray(images) ? images : []).map(normalizeImage).filter(Boolean);

const normalizeProductBody = (body = {}) => {
  const b = { ...body };
  if (b.name) b.name = String(b.name).trim();
  if (b.slug || b.name) b.slug = slugify(b.slug || b.name);
  b.images = normalizeImages(b.images).slice(0, 8);
  b.occasions = Array.isArray(b.occasions) ? b.occasions.map((s) => String(s).trim()).filter(Boolean) : [];
  b.recipients = Array.isArray(b.recipients) ? b.recipients.map((s) => String(s).trim()).filter(Boolean) : [];
  b.tags = Array.isArray(b.tags) ? b.tags.map((s) => String(s).trim()).filter(Boolean) : [];
  b.colors = Array.isArray(b.colors) ? [...new Set(b.colors.map((s) => String(s).trim()).filter(Boolean))] : [];
  ['price','compareAtPrice','sellingPrice','mrp','costPrice','taxPercent','stock','lowStockThreshold','weight','ratingAvg','ratingCount'].forEach((k) => { if (b[k] !== undefined && b[k] !== '') b[k] = Number(b[k] || 0); });
  if (b.ratingAvg !== undefined) b.ratingAvg = Math.min(5, Math.max(0, Number(b.ratingAvg || 0)));
  if (b.ratingCount !== undefined) b.ratingCount = Math.max(0, Math.floor(Number(b.ratingCount || 0)));
  delete b.variantAttributes; delete b.variantCombinations; delete b.hasVariants; delete b.defaultVariantSelections; delete b.colorImages; delete b.variants;
  return b;
};
exports.createProduct = asyncHandler(async (req, res) => {
  const body = normalizeProductBody(req.body);
  const item = await Product.create(body);
  res.status(201).json({ success: true, data: { item } });
});
exports.updateProduct = asyncHandler(async (req, res) => {
  const body = normalizeProductBody(req.body);
  const existing = await Product.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Product not found');
  const nextImageUrls = new Set(body.images.map((image) => image.url));
  const removedImages = (existing.images || []).filter((image) => image.url && !nextImageUrls.has(image.url));
  const item = await Product.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after', runValidators: true });
  if (!item) throw new ApiError(404, 'Product not found');
  const mediaService = require('../services/mediaService');
  for (const image of removedImages) { try { await mediaService.destroyStoredImage(image); } catch {} }
  res.json({ success: true, data: { item } });
});
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.json({ success: true });
  const mediaService = require('../services/mediaService');
  for (const image of product.images || []) { try { await mediaService.destroyStoredImage(image); } catch {} }
  await product.deleteOne();
  res.json({ success: true });
});

// Categories
exports.listCategories = asyncHandler(async (req, res) => { const items = await Category.find().populate('parent', 'name slug').sort({ order: 1, name: 1 }); res.json({ success: true, data: { items } }); });
exports.createCategory = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.slug) body.slug = slugify(body.name);
  body.parent = body.type === 'product' && body.parent ? body.parent : null;
  if (body.parent) {
    const parent = await Category.findById(body.parent);
    if (!parent || parent.type !== 'product' || parent.parent) throw new ApiError(400, 'Invalid parent category');
  }
  const item = await Category.create(body);
  res.status(201).json({ success: true, data: { item } });
});
exports.updateCategory = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.name && !body.slug) body.slug = slugify(body.name);
  body.parent = body.type === 'product' && body.parent ? body.parent : null;
  if (String(body.parent || '') === String(req.params.id)) throw new ApiError(400, 'Category cannot be its own parent');
  if (body.parent) {
    const parent = await Category.findById(body.parent);
    if (!parent || parent.type !== 'product' || parent.parent) throw new ApiError(400, 'Invalid parent category');
  }
  const item = await Category.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after' }).populate('parent', 'name slug');
  res.json({ success: true, data: { item } });
});
exports.deleteCategory = asyncHandler(async (req, res) => {
  const childCount = await Category.countDocuments({ parent: req.params.id });
  if (childCount) throw new ApiError(400, 'Remove or reassign subcategories first');
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Orders
exports.listOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  const q = String(req.query.q || '').trim();
  if (q) { const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); filter.$or = [{ orderNumber: rx }, { 'shippingAddress.fullName': rx }, { 'shippingAddress.email': rx }, { 'shippingAddress.phone': rx }]; }
  if (req.query.from || req.query.to) { filter.createdAt = {}; if (req.query.from) filter.createdAt.$gte = new Date(req.query.from); if (req.query.to) { const t = new Date(req.query.to); t.setHours(23,59,59,999); filter.createdAt.$lte = t; } }
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, total_desc: { total: -1 }, total_asc: { total: 1 } };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const [items, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').populate('payment').sort(sort).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) || 1, limit } });
});
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note, courier, trackingNumber, trackingUrl } = req.body;
  const order = await Order.findById(req.params.id).populate('payment'); if (!order) throw new ApiError(404, 'Order not found');
  if (status) {
    if (!canTransition(order.status, status)) throw new ApiError(400, `Invalid status transition: ${order.status} -> ${status}`);
    order.status = status;
    order.statusHistory.push({ status, note: note || `Status updated to ${status}` });
    if (status === 'Cancelled') {
      await restoreOrderInventory(Order, Product, InventoryTransaction, order, req.user._id);
    }
  }
  if (courier || trackingNumber || trackingUrl) order.tracking = { courier: courier || order.tracking?.courier, trackingNumber: trackingNumber || order.tracking?.trackingNumber, url: trackingUrl || order.tracking?.url };
  await order.save();
  if (status) try {
    const n = await Notification.create({ user: order.user, type: 'order', title: 'Order Status Updated', message: `Order ${order.orderNumber} is now ${status}.`, link: '/account?tab=orders' });
    req.app.get('io')?.to(`user:${String(order.user)}`).emit('notification', { item: n });
    const u = await User.findById(order.user).select('email name');
    await sendOrderStatusEmail(order, u);
  } catch {}
  res.json({ success: true, data: { order } });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone').populate('payment').populate('items.product', 'name slug images sku');
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ success: true, data: { order } });
});

exports.listPayments = asyncHandler(async (req, res) => {
  const items = await Payment.find().populate('user', 'name email').populate('order', 'orderNumber total status').sort({ createdAt: -1 });
  res.json({ success: true, data: { items } });
});

exports.listInventory = asyncHandler(async (req, res) => {
  const products = await Product.find().select('name sku stock lowStockThreshold isActive images price category').populate('category','name').sort({ stock: 1 });
  const tx = await InventoryTransaction.find().populate('product','name sku').populate('createdBy','name').sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: { products, transactions: tx } });
});

exports.adjustInventory = asyncHandler(async (req, res) => {
  const { quantity, note } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const before = product.stock;
  const after = Math.max(0, before + Number(quantity || 0));
  product.stock = after; await product.save();
  await InventoryTransaction.create({ product: product._id, type: 'adjustment', quantity: Number(quantity || 0), beforeStock: before, afterStock: after, note, createdBy: req.user._id });
  res.json({ success: true, data: { product } });
});

exports.listReviews = asyncHandler(async (req, res) => { const items = await Review.find().populate('user','name email').populate('product','name').sort({ createdAt: -1 }); res.json({ success: true, data: { items } }); });
exports.updateReview = asyncHandler(async (req, res) => { const item = await Review.findByIdAndUpdate(req.params.id, { isApproved: !!req.body.isApproved }, { returnDocument: 'after' }); res.json({ success: true, data: { item } }); });
exports.deleteReview = asyncHandler(async (req, res) => { await Review.findByIdAndDelete(req.params.id); res.json({ success: true }); });

exports.listNotifications = asyncHandler(async (req, res) => { const items = await Notification.find({ $or: [{ user: req.user._id }, { user: null }] }).sort({ createdAt: -1 }).limit(100); res.json({ success: true, data: { items } }); });
exports.markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, $or: [{ user: req.user._id }, { user: null }] }, { readAt: new Date() });
  await emitAdminCount(req);
  res.json({ success: true });
});
exports.deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.deleteOne({ _id: req.params.id, $or: [{ user: req.user._id }, { user: null }] });
  if (!result.deletedCount) throw new ApiError(404, 'Notification not found');
  await emitAdminCount(req);
  res.json({ success: true });
});
exports.deleteAllNotifications = asyncHandler(async (req, res) => {
  const result = await Notification.deleteMany({ $or: [{ user: req.user._id }, { user: null }] });
  await emitAdminCount(req);
  res.json({ success: true, data: { deletedCount: result.deletedCount } });
});
exports.createNotification = asyncHandler(async (req, res) => {
  const item = await Notification.create({ user: req.body.user || null, type: req.body.type || 'system', title: String(req.body.title || '').trim(), message: String(req.body.message || '').trim(), link: String(req.body.link || '').trim() || undefined, meta: req.body.meta || {} });
  if (item.user) req.app.get('io')?.to(`user:${String(item.user)}`).emit('notification', { item }); else req.app.get('io')?.to('admins').emit('admin:notification', { item });
  res.status(201).json({ success: true, data: { item } });
});

exports.listCampaigns = asyncHandler(async (req, res) => { const items = await MarketingCampaign.find().sort({ createdAt: -1 }); res.json({ success: true, data: { items } }); });
exports.createCampaign = asyncHandler(async (req, res) => { const item = await MarketingCampaign.create(req.body); res.status(201).json({ success: true, data: { item } }); });
exports.updateCampaign = asyncHandler(async (req, res) => { const item = await MarketingCampaign.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' }); res.json({ success: true, data: { item } }); });
exports.deleteCampaign = asyncHandler(async (req, res) => { await MarketingCampaign.findByIdAndDelete(req.params.id); res.json({ success: true }); });

exports.listNewsletter = asyncHandler(async (req, res) => { const items = await NewsletterSubscriber.find().sort({ createdAt: -1 }); res.json({ success: true, data: { items } }); });

exports.search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ success: true, data: { products: [], orders: [], customers: [] } });
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const [products, orders, customers] = await Promise.all([
    Product.find({ $or: [{ name: rx }, { slug: rx }, { sku: rx }] }).select('name slug images price stock isActive').limit(6),
    Order.find({ $or: [{ orderNumber: rx }, { 'shippingAddress.fullName': rx }, { 'shippingAddress.email': rx }] }).select('orderNumber total status createdAt shippingAddress.fullName').populate('user', 'name email').limit(6),
    User.find({ role: 'customer', $or: [{ name: rx }, { email: rx }, { phone: rx }] }).select('name email phone isBlocked createdAt').limit(6),
  ]);
  res.json({ success: true, data: { products, orders, customers } });
});

exports.listReturns = asyncHandler(async (req, res) => {
  const items = await ReturnRequest.find().populate('user','name email').populate('order','orderNumber total status').populate('product','name').sort({ createdAt: -1 });
  res.json({ success: true, data: { items } });
});
exports.updateReturn = asyncHandler(async (req, res) => {
  const { status, adminNote, refundReference } = req.body;
  const rr = await ReturnRequest.findById(req.params.id).populate('order');
  if (!rr) throw new ApiError(404, 'Return request not found');
  if (status) { rr.status = status; rr.statusHistory.push({ status, note: adminNote || `Return ${status}` }); }
  if (adminNote !== undefined) rr.adminNote = adminNote;
  if (refundReference !== undefined) rr.refundReference = refundReference;
  await rr.save();
  if (status && rr.order?._id) {
    const order = await Order.findById(rr.order._id);
    if (order) {
      order.status = status === 'Refunded' ? 'Refunded' : 'Return Requested';
      order.statusHistory.push({ status: order.status, note: adminNote || `Return ${status}` });
      if (status === 'Refunded') {
        await restoreOrderInventory(Order, Product, InventoryTransaction, order, req.user._id);
        order.paymentStatus = 'Refunded';
      }
      await order.save();
    }
  }
  res.json({ success: true, data: { item: rr } });
});

exports.listStaff = asyncHandler(async (req, res) => {
  const staffUsers = await User.find({ role: { $in: ['admin'] } }).select('name email role isBlocked createdAt');
  const perms = await StaffPermission.find().populate('user','name email role isBlocked');
  res.json({ success: true, data: { users: staffUsers, permissions: perms } });
});

// Customers
exports.listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = { role: 'customer' };
  const q = String(req.query.q || '').trim();
  if (q) { const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); filter.$or = [{ name: rx }, { email: rx }, { phone: rx }]; }
  if (req.query.blocked === 'true') filter.isBlocked = true;
  if (req.query.blocked === 'false') filter.isBlocked = false;
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, name: { name: 1 } };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const [items, total] = await Promise.all([
    User.find(filter).select('-password').sort(sort).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) || 1, limit } });
});
exports.toggleBlockCustomer = asyncHandler(async (req, res) => { const user = await User.findById(req.params.id); if (!user) throw new ApiError(404, 'User not found'); user.isBlocked = !user.isBlocked; await user.save(); res.json({ success: true, data: { user } }); });

// Coupons
exports.listCoupons = asyncHandler(async (req, res) => { const items = await Coupon.find().sort({ createdAt: -1 }); res.json({ success: true, data: { items } }); });
exports.createCoupon = asyncHandler(async (req, res) => { const item = await Coupon.create({ ...req.body, code: req.body.code?.toUpperCase() }); res.status(201).json({ success: true, data: { item } }); });
exports.updateCoupon = asyncHandler(async (req, res) => { const body = { ...req.body }; if (body.code) body.code = body.code.toUpperCase(); const item = await Coupon.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after' }); res.json({ success: true, data: { item } }); });
exports.deleteCoupon = asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); res.json({ success: true }); });

// Content/settings
const normalizeBanner = (body = {}) => {
  const out = { ...body };
  out.title = '';
  out.subtitle = '';
  out.ctaText = '';
  out.ctaLink = String(out.ctaLink || '').trim();
  out.frequencyValue = Math.max(0, Number(out.frequencyValue ?? out.frequencyDays ?? 1));
  out.frequencyUnit = out.frequencyUnit === 'hours' ? 'hours' : 'days';
  out.frequencyDays = out.frequencyUnit === 'days' ? out.frequencyValue : 0;
  return out;
};
exports.listBanners = asyncHandler(async (req, res) => { const items = await Banner.find().sort({ order: 1, createdAt: -1 }); res.json({ success: true, data: { items } }); });
exports.createBanner = asyncHandler(async (req, res) => { const item = await Banner.create(normalizeBanner(req.body)); res.status(201).json({ success: true, data: { item } }); });
exports.updateBanner = asyncHandler(async (req, res) => { const body = normalizeBanner(req.body); if (body.image && !body.imagePublicId) { body.imagePublicId = body.imagePublicId || ''; } const item = await Banner.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after' }); res.json({ success: true, data: { item } }); });
exports.deleteBanner = asyncHandler(async (req, res) => { await Banner.findByIdAndDelete(req.params.id); res.json({ success: true }); });

exports.getSettings = asyncHandler(async (req, res) => { let item = await StoreSettings.findOne({ key: 'default' }); if (!item) item = await StoreSettings.create({ key: 'default' }); res.json({ success: true, data: { item } }); });
exports.updateSettings = asyncHandler(async (req, res) => { const item = await StoreSettings.findOneAndUpdate({ key: 'default' }, { $set: req.body, key: 'default' }, { returnDocument: 'after', upsert: true }); res.json({ success: true, data: { item } }); });


exports.getNotificationInsights = asyncHandler(async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const [monthOrders, prevOrders, totalOrders, lowStock, outOfStock] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: monthStart } }),
    Order.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
    Order.countDocuments(),
    Product.find({ isActive: true, $expr: { $lte: ['$stock', '$lowStockThreshold'] }, stock: { $gt: 0 } }).select('name stock lowStockThreshold').sort({ stock: 1 }).limit(10),
    Product.countDocuments({ isActive: true, stock: { $lte: 0 } }),
  ]);
  res.json({ success: true, data: { insights: { monthOrders, prevOrders, totalOrders, outOfStock, lowStock } } });
});

exports.generateAdminAlerts = asyncHandler(async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const monthKey = `${monthStart.getFullYear()}-${monthStart.getMonth()+1}`;
  const [monthOrders, prevOrders, totalOrders, lowStockProducts] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: monthStart } }),
    Order.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
    Order.countDocuments(),
    Product.find({ isActive: true, $expr: { $lte: ['$stock', '$lowStockThreshold'] } }).select('name stock lowStockThreshold').sort({ stock: 1 }).limit(20),
  ]);
  let created = 0;
  for (const p of lowStockProducts) {
    const n = await createAdminNotification(req, {
      type: 'stock',
      title: p.stock <= 0 ? 'Out of Stock' : 'Low Stock Alert',
      message: `${p.name} has ${p.stock} left (threshold ${p.lowStockThreshold || 5}).`,
      link: '/admin/inventory',
      meta: { productId: p._id, stock: p.stock },
      dedupeKey: `stock-${p._id}-${p.stock <= 0 ? 'out' : 'low'}`,
      dedupeMs: 6 * 60 * 60 * 1000,
    }); if (n) created++;
  }
  for (const m of [100, 500, 1000, 5000]) {
    if (totalOrders >= m) { const n = await createAdminNotification(req, { type:'milestone', title:`Milestone: ${m} Orders`, message:`Store has reached ${totalOrders} total orders (milestone ${m}+).`, link:'/admin/reports', dedupeKey:`orders-${m}`, dedupeMs:365*24*60*60*1000 }); if (n) created++; }
  }
  if (prevOrders > 0 && monthOrders > prevOrders) {
    const n = await createAdminNotification(req, { type:'milestone', title:'Monthly Orders Surpassed', message:`This month: ${monthOrders} orders, last month: ${prevOrders}.`, link:'/admin/reports', dedupeKey:`month-surpass-${monthKey}`, dedupeMs:40*24*60*60*1000 });
    if (n) created++;
  }
  await emitAdminCount(req);
  res.json({ success: true, data: { created, insights: { monthOrders, prevOrders, totalOrders, lowStockCount: lowStockProducts.length } } });
});

