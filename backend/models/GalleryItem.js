const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true },
  publicId: { type: String, default: '' },
  folder: { type: String, default: '' },
  format: { type: String, default: '' },
  caption: { type: String, default: '' },
  instagramUrl: { type: String, default: '' },
  likes: { type: Number, default: 0 },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
