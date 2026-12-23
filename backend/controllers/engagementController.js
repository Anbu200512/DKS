const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const Notification = require('../models/Notification');
const OccasionReminder = require('../models/OccasionReminder');
const Banner = require('../models/Banner');

exports.subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  if (!email) return res.status(400).json({ success: false, message: 'Email required' });
  await NewsletterSubscriber.findOneAndUpdate({ email }, { email, isActive: true }, { upsert: true, returnDocument: 'after' });
  res.json({ success: true, message: 'Subscribed successfully' });
});

exports.getNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: { items } });
});
exports.markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { readAt: new Date() });
  res.json({ success: true });
});
exports.deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!result.deletedCount) throw new ApiError(404, 'Notification not found');
  res.json({ success: true });
});
exports.deleteAllNotifications = asyncHandler(async (req, res) => {
  const result = await Notification.deleteMany({ user: req.user._id });
  res.json({ success: true, data: { deletedCount: result.deletedCount } });
});

exports.listReminders = asyncHandler(async (req, res) => { const items = await OccasionReminder.find({ user: req.user._id }).sort({ date: 1 }); res.json({ success: true, data: { items } }); });
exports.createReminder = asyncHandler(async (req, res) => { const item = await OccasionReminder.create({ ...req.body, user: req.user._id }); res.status(201).json({ success: true, data: { item } }); });
exports.deleteReminder = asyncHandler(async (req, res) => { await OccasionReminder.findOneAndDelete({ _id: req.params.id, user: req.user._id }); res.json({ success: true }); });

exports.getBanners = asyncHandler(async (req, res) => {
  const items = await Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: { items } });
});

exports.getPopup = asyncHandler(async (req, res) => {
  const now = new Date();
  const item = await Banner.findOne({
    isActive: true,
    placement: 'site-popup',
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $exists: false } }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $exists: false } }, { endsAt: { $gte: now } }] },
    ],
  }).sort({ order: 1, updatedAt: -1 });
  res.json({ success: true, data: { item } });
});
