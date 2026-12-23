const mongoose = require('mongoose');
const bannerSchema = new mongoose.Schema({
  title: String,
  subtitle: String,
  image: String,
  imagePublicId: { type: String, default: '' },
  imageFolder: { type: String, default: '' },
  imageFormat: { type: String, default: '' },
  ctaText: String,
  ctaLink: String,
  placement: { type: String, default: 'home-hero' },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  delaySeconds: { type: Number, default: 3 },
  frequencyDays: { type: Number, default: 1 },
  frequencyValue: { type: Number, default: 1 },
  frequencyUnit: { type: String, enum: ['hours', 'days'], default: 'days' },
  startsAt: Date,
  endsAt: Date,
}, { timestamps: true });
module.exports = mongoose.model('Banner', bannerSchema);
