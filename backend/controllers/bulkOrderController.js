const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const BulkOrder = require('../models/BulkOrder');
const { createAdminNotification } = require('../utils/adminNotifications');

const STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'];
const clean = (value) => String(value ?? '').trim();

exports.create = asyncHandler(async (req, res) => {
  const name = clean(req.body.name);
  const company = clean(req.body.company);
  const email = clean(req.body.email).toLowerCase();
  const whatsapp = clean(req.body.whatsapp || req.body.phone);
  const giftType = clean(req.body.giftType);
  const message = clean(req.body.message);
  const quantity = Number(req.body.quantity);

  if (name.length < 2) throw new ApiError(400, 'Please enter your full name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Please enter a valid email address');
  const digits = whatsapp.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) throw new ApiError(400, 'Please enter a valid WhatsApp number');
  if (!Number.isFinite(quantity) || quantity < 1) throw new ApiError(400, 'Please enter a valid quantity');

  let deliveryDate;
  if (clean(req.body.deliveryDate)) {
    deliveryDate = new Date(req.body.deliveryDate);
    if (Number.isNaN(deliveryDate.getTime())) throw new ApiError(400, 'Please enter a valid delivery date');
  }

  const item = await BulkOrder.create({
    name, company, email, phone: whatsapp, whatsapp, quantity,
    giftType: giftType || 'Other',
    deliveryDate,
    message,
    source: clean(req.body.source) || 'Website',
  });

  await createAdminNotification(req, {
    type: 'bulk_order',
    title: 'New bulk order inquiry',
    message: `${name} requested a quote for ${quantity} units${giftType ? ` (${giftType})` : ''}.`,
    link: '/admin/bulk-orders',
    meta: { bulkOrderId: String(item._id) },
  });

  res.status(201).json({ success: true, data: { item } });
});

exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};

  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;

  const q = clean(req.query.q);
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { company: rx }, { email: rx }, { phone: rx }, { whatsapp: rx }];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    quantity_desc: { quantity: -1 },
    quantity_asc: { quantity: 1 },
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    BulkOrder.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    BulkOrder.countDocuments(filter),
  ]);

  res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) || 1, limit } });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await BulkOrder.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Bulk order inquiry not found');

  if (req.body.status !== undefined) {
    if (!STATUSES.includes(req.body.status)) throw new ApiError(400, 'Invalid status');
    item.status = req.body.status;
  }
  if (req.body.adminNote !== undefined) item.adminNote = clean(req.body.adminNote).slice(0, 2000);

  await item.save();
  res.json({ success: true, data: { item } });
});

exports.remove = asyncHandler(async (req, res) => {
  const item = await BulkOrder.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Bulk order inquiry not found');
  res.json({ success: true });
});
