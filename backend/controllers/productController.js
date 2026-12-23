const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

const Order = require('../models/Order');

exports.listProducts = asyncHandler(async (req, res) => {
  const { q, category, recipient, occasion, minPrice, maxPrice, minRating, color, availability, sort, filter, collection, page = 1, limit = 12 } = req.query;
  const query = { isActive: true };
  if (q) query.$text = { $search: q };
  if (category) {
    const cat = await Category.findOne({ $or: [{ slug: category }, { name: category }] });
    if (cat) {
      const childIds = await Category.find({ parent: cat._id, isActive: true }).distinct('_id');
      query.category = childIds.length ? { $in: [cat._id, ...childIds] } : cat._id;
    } else query.category = null;
  }
  if (occasion) query.occasions = occasion;
  const addOr = (conditions) => { query.$and = [...(query.$and || []), { $or: conditions }]; };
  if (recipient) addOr([{ tags: recipient }, { 'seo.keywords': recipient }, { name: new RegExp(recipient.replace(/-/g, ' '), 'i') }, { description: new RegExp(recipient.replace(/-/g, ' '), 'i') }]);
  if (color) query.colors = color;
  if (minPrice || maxPrice) query.price = { ...(minPrice ? { $gte: Number(minPrice) } : {}), ...(maxPrice ? { $lte: Number(maxPrice) } : {}) };
  if (minRating) query.ratingAvg = { $gte: Number(minRating) };
  if (availability === 'in-stock') query.stock = { $gt: 0 };
  if (availability === 'out-of-stock') query.stock = { $lte: 0 };
  if (filter === 'new') query.isNew = true;
  if (filter === 'trending') addOr([{ tags: 'trending' }, { isFeatured: true }]);
  if (filter === 'featured') query.isFeatured = true;
  if (collection === 'premium') query.price = { ...(query.price || {}), $gte: Math.max(2000, Number(minPrice || 0)) };

  const sortMap = { newest: { createdAt: -1 }, 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, popularity: { ratingCount: -1 }, rating: { ratingAvg: -1 }, featured: { isFeatured: -1, isBestseller: -1 } };
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  if (filter === 'bestsellers') {
    const sales = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Successful', 'Refunded', 'Partially Refunded'] }, status: { $nin: ['Cancelled'] } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
      { $sort: { units: -1 } },
    ]);
    const rankedIds = sales.map((s) => s._id).filter(Boolean);
    const bestsellerQuery = { ...query, ...(rankedIds.length ? { $and: [...(query.$and || []), { $or: [{ _id: { $in: rankedIds } }, { isBestseller: true }] }] } : { isBestseller: true }) };
    const total = await Product.countDocuments(bestsellerQuery);
    const candidates = await Product.find(bestsellerQuery).populate('category', 'name slug').select('name slug price compareAtPrice images category ratingAvg ratingCount stock badge isNew isFeatured isBestseller tags').lean();
    const rank = new Map(rankedIds.map((id, i) => [String(id), i]));
    candidates.sort((a, b) => {
      const ra = rank.has(String(a._id)) ? rank.get(String(a._id)) : Number.MAX_SAFE_INTEGER;
      const rb = rank.has(String(b._id)) ? rank.get(String(b._id)) : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return (b.ratingCount || 0) - (a.ratingCount || 0);
    });
    const items = candidates.slice(skip, skip + limitNum);
    return res.json({ success: true, data: { items, total, page: pageNum, totalPages: Math.ceil(total / limitNum) } });
  }

  let [items, total] = await Promise.all([
    Product.find(query).populate('category', 'name slug').sort(sortMap[sort] || sortMap.featured).skip(skip).limit(limitNum),
    Product.countDocuments(query),
  ]);
  if (q && !items.length) {
    const escaped = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const partial = new RegExp(escaped, 'i');
    const categories = await Category.find({ name: partial }).distinct('_id');
    const children = categories.length ? await Category.find({ parent: { $in: categories } }).distinct('_id') : [];
    const fallbackQuery = { ...query };
    delete fallbackQuery.$text;
    fallbackQuery.$or = [
      { name: partial }, { slug: partial }, { sku: partial }, { subcategory: partial }, { description: partial }, { shortDescription: partial }, { tags: partial },
      ...([...categories, ...children].length ? [{ category: { $in: [...categories, ...children] } }] : []),
    ];
    [items, total] = await Promise.all([
      Product.find(fallbackQuery).populate('category', 'name slug').sort(sortMap[sort] || sortMap.featured).skip(skip).limit(limitNum),
      Product.countDocuments(fallbackQuery),
    ]);
  }
  res.json({ success: true, data: { items, total, page: pageNum, totalPages: Math.ceil(total / limitNum) } });
});

exports.getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  const related = await Product.find({ _id: { $ne: product._id }, isActive: true, $or: [{ category: product.category?._id }, { occasions: { $in: product.occasions || [] } }] }).limit(4);
  res.json({ success: true, data: { product, related } });
});
