const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['banner','festival','discount','flash_sale','email'], default: 'banner' },
  status: { type: String, enum: ['draft','scheduled','active','ended'], default: 'draft' },
  startAt: Date,
  endAt: Date,
  content: { type: Object, default: {} },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
module.exports = mongoose.model('MarketingCampaign', schema);
