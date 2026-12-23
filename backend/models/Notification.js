const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, default: null },
  type: { type: String, default: 'system', index: true },
  title: String, message: String, link: String, readAt: Date,
  meta: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });
module.exports = mongoose.model('Notification', notificationSchema);
