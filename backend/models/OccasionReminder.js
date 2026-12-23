const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  occasion: { type: String, required: true },
  date: { type: Date, required: true },
  recipientName: String,
  notes: String,
  notifyDaysBefore: { type: Number, default: 7 },
  isActive: { type: Boolean, default: true },
  lastNotifiedYear: { type: Number, default: null },
}, { timestamps: true });
module.exports = mongoose.model('OccasionReminder', schema);
