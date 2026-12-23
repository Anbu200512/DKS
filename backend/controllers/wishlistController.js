const crypto = require('crypto');
const Wishlist = require('../models/Wishlist');
const asyncHandler = require('../utils/asyncHandler');

async function getOrCreate(userId) {
  let wl = await Wishlist.findOne({ user: userId }).populate('products');
  if (!wl) wl = await Wishlist.create({ user: userId, products: [] });
  return Wishlist.findById(wl._id).populate('products');
}

exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreate(req.user._id);
  res.json({ success: true, data: { wishlist } });
});

exports.add = asyncHandler(async (req, res) => {
  const wl = await getOrCreate(req.user._id);
  const id = req.body.productId;
  if (!wl.products.some((p) => p._id.toString() === id)) wl.products.push(id);
  await wl.save();
  res.json({ success: true, data: { wishlist: await getOrCreate(req.user._id) } });
});

exports.moveToCart = asyncHandler(async (req, res) => {
  const Cart = require('../models/Cart');
  const Product = require('../models/Product');
  const { productId } = req.params;
  const wl = await getOrCreate(req.user._id);
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const existing = cart.items.find((i) => i.product.toString() === productId && !i.giftWrap && !i.greetingCard && !(i.message || ''));
  if (existing) existing.quantity = Math.min(product.stock || existing.quantity + 1, existing.quantity + 1);
  else cart.items.push({ product: productId, quantity: 1 });
  wl.products = wl.products.filter((p) => p._id.toString() !== productId);
  await Promise.all([cart.save(), wl.save()]);
  res.json({ success: true, data: { wishlist: await getOrCreate(req.user._id) } });
});

exports.remove = asyncHandler(async (req, res) => {
  const wl = await getOrCreate(req.user._id);
  wl.products = wl.products.filter((p) => p._id.toString() !== req.params.productId);
  await wl.save();
  res.json({ success: true, data: { wishlist: await getOrCreate(req.user._id) } });
});

exports.share = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOne({ user: req.user._id }) || await Wishlist.create({ user: req.user._id, products: [] });
  wl.isPublic = true;
  if (!wl.shareToken) wl.shareToken = crypto.randomBytes(12).toString('hex');
  await wl.save();
  res.json({ success: true, data: { shareToken: wl.shareToken } });
});

exports.getShared = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOne({ shareToken: req.params.token, isPublic: true }).populate('products');
  if (!wl) return res.status(404).json({ success: false, message: 'Wishlist not found' });
  res.json({ success: true, data: { wishlist: { products: wl.products } } });
});
