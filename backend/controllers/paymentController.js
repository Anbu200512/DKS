const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { createAdminNotification } = require('../utils/adminNotifications');
const { sendOrderPlacedEmail } = require('../utils/transactionalEmail');
const getRazorpay = require('../config/razorpay');
const { normalizeMobile, reserve: reserveCouponRedemption, redeem: redeemCouponRedemption, release: releaseCouponRedemption } = require('../utils/couponRedemption');
const { availableStock, unitPrice, reserveProductStock } = require('../utils/productInventory');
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
  return { subtotal, giftWrapFee, discount, shipping, total };
};

async function maybeAdminMilestones(req, order) {
  try {
    const totalOrders = await Order.countDocuments();
    for (const m of [100, 500, 1000, 5000]) {
      if (totalOrders === m) await createAdminNotification(req, { type: 'milestone', title: `Milestone: ${m} Orders`, message: `Store reached ${m} total orders. Latest: ${order.orderNumber}.`, link: '/admin/reports', dedupeKey: `orders-${m}`, dedupeMs: 365*24*60*60*1000 });
    }
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    const [monthOrders, prevOrders] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: start } }),
      Order.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
    ]);
    if (prevOrders > 0 && monthOrders === prevOrders + 1) {
      const monthKey = `${start.getFullYear()}-${start.getMonth()+1}`;
      await createAdminNotification(req, { type: 'milestone', title: 'Monthly Orders Surpassed', message: `This month has ${monthOrders} orders, surpassing last month's ${prevOrders}.`, link: '/admin/reports', dedupeKey: `month-surpass-${monthKey}`, dedupeMs: 40*24*60*60*1000 });
    }
  } catch {}
}

const makeOrderNumber = () => `DKS-${Date.now().toString().slice(-8)}-${Math.floor(1000 + Math.random() * 9000)}`;
const isEmail = (v = '') => /^\S+@\S+\.\S+$/.test(String(v).trim());
const isPhone = (v = '') => /^\d{10}$/.test(String(v).replace(/\D/g, ''));
const isPincode = (v = '') => /^\d{6}$/.test(String(v).trim());

const validateAddress = (address = {}, customer = {}) => {
  for (const key of ['fullName', 'phone', 'line1', 'area', 'city', 'state', 'pincode']) {
    if (!String(address[key] || '').trim()) throw new ApiError(400, `${key} is required`);
  }
  if (!isPhone(address.phone)) throw new ApiError(400, 'Valid 10-digit phone number is required');
  if (!isPincode(address.pincode)) throw new ApiError(400, 'Valid 6-digit pincode is required');
  if (customer.email && !isEmail(customer.email)) throw new ApiError(400, 'Valid email is required');
  if (customer.phone && !isPhone(customer.phone)) throw new ApiError(400, 'Valid contact number is required');
  return {
    fullName: String(address.fullName).trim(),
    phone: String(address.phone).replace(/\D/g, '').slice(-10),
    line1: String(address.line1).trim(),
    line2: String(address.line2 || '').trim(),
    area: String(address.area).trim(),
    city: String(address.city).trim(),
    state: String(address.state).trim(),
    pincode: String(address.pincode).trim(),
    country: String(address.country || 'India').trim() || 'India',
  };
};

const buildBuyNowCart = async (buyNowItem = {}) => {
  const productId = buyNowItem.productId || buyNowItem.product?._id || buyNowItem.product?.id;
  const qty = Math.max(1, Number(buyNowItem.quantity || 1));
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(400, 'Product unavailable');
  if (availableStock(product) < qty) throw new ApiError(400, `Insufficient stock for ${product.name}`);
  let coupon = null;
  const couponCode = String(buyNowItem.couponCode || '').trim().toUpperCase();
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode, isActive: true });
    if (!coupon) throw new ApiError(400, 'Invalid coupon code');
    if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon expired');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, 'Coupon usage limit reached');
  const subtotal = unitPrice(product, buyNowItem.color) * qty + (buyNowItem.giftWrap ? GIFT_WRAP_FEE * qty : 0);
    if (subtotal < (coupon.minPurchase || 0)) throw new ApiError(400, `Minimum purchase is Rs. ${coupon.minPurchase}`);
  }
  return {
    _id: null,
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

const getCartAndTotals = async (userId, buyNowItem, state, includeDelivery = true) => {
  if (buyNowItem) {
    const cart = await buildBuyNowCart(buyNowItem);
    const delivery = includeDelivery ? await calculateDelivery(state, calcTotals(cart.items).subtotal) : null;
    return { cart, totals: calcTotals(cart.items, cart.coupon, delivery?.charge || 0), mode: 'buynow', delivery };
  }
  const cart = await Cart.findOne({ user: userId }).populate('items.product').populate('coupon');
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');
  for (const item of cart.items) {
    if (!item.product || !item.product.isActive) throw new ApiError(400, 'A cart item is unavailable');
    if (availableStock(item.product) < item.quantity) throw new ApiError(400, `Insufficient stock for ${item.product.name}`);
  }
  const delivery = includeDelivery ? await calculateDelivery(state, calcTotals(cart.items).subtotal) : null;
  return { cart, totals: calcTotals(cart.items, cart.coupon, delivery?.charge || 0), mode: 'cart', delivery };
};

const reserveStock = async (cart, req) => {
  const lowStock = [];
  for (const item of cart.items) {
    const updated = await reserveProductStock(Product, item);
    if (!updated) throw new ApiError(400, `Insufficient stock for ${item.product.name}`);
    await InventoryTransaction.create({ product: item.product._id, type: 'sale', quantity: -Number(item.quantity), beforeStock: Number(item.product.stock || 0), afterStock: Number(updated.stock || 0), note: `Order stock reserved for ${item.product.name}` });
    if (Number(updated.stock) <= Number(updated.lowStockThreshold || 5)) lowStock.push({ id: String(updated._id), name: updated.name, stock: updated.stock, threshold: updated.lowStockThreshold || 5 });
  }
  for (const p of lowStock) {
    await createAdminNotification(req, {
      type: 'stock',
      title: p.stock <= 0 ? 'Out of Stock' : 'Low Stock Alert',
      message: `${p.name} has ${p.stock} left (threshold ${p.threshold}).`,
      link: '/admin/inventory',
      meta: { productId: p.id, stock: p.stock },
      dedupeKey: `stock-${p.id}-${p.stock <= 0 ? 'out' : 'low'}`,
      dedupeMs: 6 * 60 * 60 * 1000,
    });
  }
};

const buildOrderItems = (cart) => cart.items.map((i) => ({
  product: i.product._id, name: i.product.name, sku: i.product.sku || '', image: i.product.images?.[0]?.url || '',
  price: unitPrice(i.product, i.color), quantity: i.quantity, color: i.color || '',
  personalization: (i.personalization && typeof i.personalization.entries === 'function') ? Object.fromEntries(i.personalization.entries()) : (Array.isArray(i.personalization) ? Object.fromEntries(i.personalization) : (i.personalization && typeof i.personalization === 'object' ? i.personalization : {})), giftWrap: i.giftWrap, greetingCard: i.greetingCard, message: i.message || '',
}));

const finalizeOrder = async ({ req, userId, cart, totals, address, deliveryMethod, notes, customer, status, paymentStatus, historyNote, payment, statusHistory = [], mode = 'cart', couponMobile = '', delivery }) => {
  await reserveStock(cart, req);
  const order = await Order.create({
    user: userId, orderNumber: makeOrderNumber(), items: buildOrderItems(cart), shippingAddress: address, status, statusHistory,
    payment: payment?._id, paymentStatus, subtotal: totals.subtotal, giftWrapFee: totals.giftWrapFee || 0, discount: totals.discount, shipping: totals.shipping, total: totals.total,
    couponCode: cart.coupon?.code || '', couponMobile: cart.coupon ? couponMobile : '', deliveryMethod, inventoryReservedAt: new Date(),
    deliveryPricingSnapshot: { state: address.state, calculatedCharge: delivery.charge, configuredAt: delivery.pricing.updatedAt },
    notes: [notes, customer.firstName ? `First name: ${String(customer.firstName).trim()}` : '', customer.email ? `Email: ${String(customer.email).trim()}` : '', customer.phone ? `Contact: ${String(customer.phone).replace(/\D/g, '').slice(-10)}` : '', historyNote, mode === 'buynow' ? 'Checkout mode: Buy Now' : ''].filter(Boolean).join(' | '),
  });
  if (payment) { payment.order = order._id; await payment.save(); }
  if (mode !== 'buynow' && cart?._id) { cart.items = []; cart.coupon = null; await cart.save(); }
  return order;
};

exports.placeUpiOrder = asyncHandler(async (req, res) => {
  const { address = {}, deliveryMethod = 'standard', notes, customer = {}, buyNowItem } = req.body;
  const normalizedAddress = validateAddress(address, customer);
  const { cart, totals, mode, delivery } = await getCartAndTotals(req.user._id, buyNowItem, normalizedAddress.state);
  const couponMobile = cart.coupon ? normalizeMobile(customer.phone || address.phone) : '';
  const couponClaimRef = cart.coupon ? crypto.randomBytes(16).toString('hex') : '';
  if (cart.coupon) await reserveCouponRedemption({ couponId: cart.coupon._id, mobile: couponMobile, userId: req.user._id, checkoutRef: couponClaimRef });
  const payment = await Payment.create({ user: req.user._id, provider: 'upi', method: 'upi', amount: totals.total, currency: 'INR', status: 'captured', raw: { mode: 'manual-upi', note: 'Manual UPI confirmation', buyNow: mode === 'buynow', couponClaimRef } });
  const order = await finalizeOrder({
    req, userId: req.user._id, cart, totals, address: normalizedAddress, deliveryMethod, notes, customer, delivery,
    status: 'Confirmed', paymentStatus: 'Successful', historyNote: 'UPI payment confirmed',
    statusHistory: [{ status: 'Pending', note: 'Order created' }, { status: 'Confirmed', note: 'UPI payment confirmed' }], payment, mode, couponMobile,
  });
  if (cart.coupon) await redeemCouponRedemption({ couponId: cart.coupon._id, mobile: couponMobile, checkoutRef: couponClaimRef });
  await createAdminNotification(req, { type: 'order', title: 'New UPI Order', message: `Order ${order.orderNumber} placed for ?${Number(order.total||0).toFixed(2)}.`, link: '/admin/orders', meta: { orderId: order._id, orderNumber: order.orderNumber } });
  try { const u = await User.findById(req.user._id).select('email name'); const n = await Notification.create({ user: req.user._id, type: 'order', title: 'Order Confirmed', message: `Your order ${order.orderNumber} has been confirmed.`, link: '/account?tab=orders' }); req.app.get('io')?.to(`user:${String(req.user._id)}`).emit('notification', { item: n }); await sendOrderPlacedEmail(order, u); } catch {}
  await maybeAdminMilestones(req, order);
  res.status(201).json({ success: true, data: { order: { id: order._id, orderNumber: order.orderNumber, status: order.status } } });
});

exports.createRazorpayOrder = asyncHandler(async (req, res) => {
  const razorpay = getRazorpay();
  if (!razorpay) throw new ApiError(500, 'Razorpay is not configured');
  const { address = {}, deliveryMethod = 'standard', notes, customer = {}, buyNowItem } = req.body;
  const normalizedAddress = validateAddress(address, customer);
  const { cart, totals, mode, delivery } = await getCartAndTotals(req.user._id, buyNowItem, normalizedAddress.state);
  const couponMobile = cart.coupon ? normalizeMobile(customer.phone || address.phone) : '';
  const couponClaimRef = cart.coupon ? crypto.randomBytes(16).toString('hex') : '';
  const localOrder = await Order.create({
    user: req.user._id, orderNumber: makeOrderNumber(), items: buildOrderItems(cart), shippingAddress: normalizedAddress,
    status: 'Pending', statusHistory: [{ status: 'Pending', note: 'Razorpay order created' }], paymentStatus: 'Pending',
     subtotal: totals.subtotal, giftWrapFee: totals.giftWrapFee || 0, discount: totals.discount, shipping: totals.shipping, total: totals.total, couponCode: cart.coupon?.code || '', couponMobile, deliveryMethod, deliveryPricingSnapshot: { state: normalizedAddress.state, calculatedCharge: delivery.charge, configuredAt: delivery.pricing.updatedAt },
    notes: [notes, customer.firstName ? `First name: ${String(customer.firstName).trim()}` : '', customer.email ? `Email: ${String(customer.email).trim()}` : '', customer.phone ? `Contact: ${String(customer.phone).replace(/\D/g, '').slice(-10)}` : '', mode === 'buynow' ? 'Checkout mode: Buy Now' : ''].filter(Boolean).join(' | '),
  });
  if (cart.coupon) await reserveCouponRedemption({ couponId: cart.coupon._id, mobile: couponMobile, userId: req.user._id, checkoutRef: couponClaimRef });
  const rpOrder = await razorpay.orders.create({ amount: Math.round(totals.total * 100), currency: 'INR', receipt: localOrder.orderNumber, notes: { localOrderId: String(localOrder._id), userId: String(req.user._id), mode } });
  const payment = await Payment.create({ user: req.user._id, order: localOrder._id, provider: 'razorpay', razorpayOrderId: rpOrder.id, amount: totals.total, currency: 'INR', status: 'created', raw: { create: rpOrder, buyNow: mode === 'buynow', buyNowItem: mode === 'buynow' ? buyNowItem : undefined, couponClaimRef, couponId: cart.coupon?._id ? String(cart.coupon._id) : undefined } });
  localOrder.payment = payment._id; await localOrder.save();
  res.json({ success: true, data: { keyId: process.env.RAZORPAY_KEY_ID, razorpayOrderId: rpOrder.id, amount: rpOrder.amount, currency: rpOrder.currency, localOrderId: localOrder._id, orderNumber: localOrder.orderNumber, mode, customer: { name: normalizedAddress.fullName, email: customer.email || req.user.email, contact: normalizedAddress.phone } } });
});

exports.verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, localOrderId } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !localOrderId) throw new ApiError(400, 'Missing payment verification fields');
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '').update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  if (expected !== razorpay_signature) throw new ApiError(400, 'Invalid payment signature');
  const order = await Order.findOne({ _id: localOrderId, user: req.user._id }).populate('payment');
  if (!order) throw new ApiError(404, 'Order not found');
  const paymentDoc = await Payment.findOne(order.payment?._id ? { _id: order.payment._id } : { razorpayOrderId: razorpay_order_id });
  if (order.paymentStatus === 'Successful') {
    if (order.couponCode && order.couponMobile && paymentDoc?.raw?.couponClaimRef) {
      const coupon = await Coupon.findOne({ code: order.couponCode });
      if (coupon) await redeemCouponRedemption({ couponId: coupon._id, mobile: order.couponMobile, checkoutRef: paymentDoc.raw.couponClaimRef });
    }
    return res.json({ success: true, data: { order: { id: order._id, orderNumber: order.orderNumber, status: order.status } } });
  }
  const buyNowItem = paymentDoc?.raw?.buyNowItem;
  const mode = buyNowItem ? 'buynow' : 'cart';
  const { cart, totals } = await getCartAndTotals(req.user._id, buyNowItem, order.shippingAddress.state, false);
  // Razorpay captured the amount when its payment order was created; preserve that delivery charge
  // and its pricing snapshot even if an administrator edits rates before verification.
  totals.shipping = Number(order.shipping || 0);
  totals.total = Math.max(0, totals.subtotal - totals.discount + totals.shipping);
  await reserveStock(cart, req);
  order.items = buildOrderItems(cart);
  order.inventoryReservedAt = new Date();
  order.subtotal = totals.subtotal; order.giftWrapFee = totals.giftWrapFee || 0; order.discount = totals.discount; order.shipping = totals.shipping; order.total = totals.total; order.couponCode = cart.coupon?.code || '';
  order.status = 'Confirmed'; order.paymentStatus = 'Successful'; order.statusHistory.push({ status: 'Confirmed', note: 'Razorpay payment verified' });
  await order.save();
  const paymentQuery = order.payment?._id ? { _id: order.payment._id } : { razorpayOrderId: razorpay_order_id };
  await Payment.findOneAndUpdate(paymentQuery, { $set: { user: req.user._id, order: order._id, provider: 'razorpay', razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, amount: order.total, currency: 'INR', status: 'captured', method: 'razorpay', raw: { ...(paymentDoc?.raw || {}), verified: true } } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
  if (cart.coupon && order.couponMobile && paymentDoc?.raw?.couponClaimRef) await redeemCouponRedemption({ couponId: cart.coupon._id, mobile: order.couponMobile, checkoutRef: paymentDoc.raw.couponClaimRef });
  if (mode !== 'buynow' && cart?._id) { cart.items = []; cart.coupon = null; await cart.save(); }
  await createAdminNotification(req, { type: 'order', title: 'New Razorpay Order', message: `Order ${order.orderNumber} paid for ?${Number(order.total||0).toFixed(2)}.`, link: '/admin/orders', meta: { orderId: order._id, orderNumber: order.orderNumber } });
  try { const u = await User.findById(req.user._id).select('email name'); const n = await Notification.create({ user: req.user._id, type: 'order', title: 'Order Confirmed', message: `Your order ${order.orderNumber} has been confirmed.`, link: '/account?tab=orders' }); req.app.get('io')?.to(`user:${String(req.user._id)}`).emit('notification', { item: n }); await sendOrderPlacedEmail(order, u); } catch {}
  await maybeAdminMilestones(req, order);
  res.json({ success: true, data: { order: { id: order._id, orderNumber: order.orderNumber, status: order.status } } });
});

exports.releaseRazorpayCoupon = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.body.localOrderId, user: req.user._id });
  if (order?.couponCode && order.couponMobile) {
    const [coupon, payment] = await Promise.all([
      Coupon.findOne({ code: order.couponCode }),
      Payment.findOne({ order: order._id }),
    ]);
    if (coupon && payment?.raw?.couponClaimRef) {
      await releaseCouponRedemption({ couponId: coupon._id, mobile: order.couponMobile, checkoutRef: payment.raw.couponClaimRef });
    }
  }
  res.json({ success: true });
});

exports.razorpayWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return res.status(200).json({ received: true, ignored: 'no webhook secret' });
  const signature = req.headers['x-razorpay-signature'];
  const body = req.rawBody || JSON.stringify(req.body || {});
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  if (signature !== expected) throw new ApiError(400, 'Invalid webhook signature');
  const event = req.body?.event;
  if (event === 'payment.captured') {
    const entity = req.body?.payload?.payment?.entity || {};
    await Payment.findOneAndUpdate({ razorpayPaymentId: entity.id }, { $set: { status: 'captured', method: entity.method, raw: req.body } });
  }
  res.json({ received: true });
});
