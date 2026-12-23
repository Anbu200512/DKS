const mongoose = require('mongoose');

const deliveryPricingSchema = new mongoose.Schema({
  state: { type: String, required: true, unique: true, index: true },
  deliveryCharge: { type: Number, min: 0, required: true },
  freeDeliveryAbove: { type: Number, min: 0, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPricing', deliveryPricingSchema);
