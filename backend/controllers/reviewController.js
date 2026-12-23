const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

async function refreshProductRating(productId) {
  const agg = await Review.aggregate([{ $match: { product: productId, isApproved: true } }, { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  await Product.findByIdAndUpdate(productId, { ratingAvg: agg[0]?.avg || 0, ratingCount: agg[0]?.count || 0 });
}

exports.getProductReviews = asyncHandler(async (req, res) => {
  const items = await Review.find({ product: req.params.productId, isApproved: true }).populate('user', 'name').sort({ createdAt: -1 });
  res.json({ success: true, data: { items } });
});

exports.createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const purchased = await Order.findOne({ user: req.user._id, status: 'Delivered', 'items.product': productId });
  const review = await Review.create({ user: req.user._id, product: productId, order: purchased?._id, rating, comment, isApproved: true });
  await refreshProductRating(review.product);
  res.status(201).json({ success: true, data: { review } });
});
