const mongoose = require('mongoose');

const bulkOrderSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  company: { type: String, trim: true, default: '' },
  email: { type: String, trim: true, lowercase: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  whatsapp: { type: String, trim: true, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  giftType: { type: String, trim: true, default: '' },
  deliveryDate: Date,
  message: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['New', 'Contacted', 'Quoted', 'Closed'], default: 'New', index: true },
  adminNote: { type: String, trim: true, default: '' },
  source: { type: String, default: 'Website' },
}, { timestamps: true });

bulkOrderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('BulkOrder', bulkOrderSchema);
