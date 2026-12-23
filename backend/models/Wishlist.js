const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true, index: true },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  isPublic: { type: Boolean, default: false },
  shareToken: { type: String, index: true, sparse: true },
}, { timestamps: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
