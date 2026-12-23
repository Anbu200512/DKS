const Address = require('../models/Address');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const items = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, data: { items } });
});
exports.create = asyncHandler(async (req, res) => {
  if (req.body.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const item = await Address.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: { item } });
});
exports.update = asyncHandler(async (req, res) => {
  if (req.body.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const item = await Address.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { returnDocument: 'after' });
  if (!item) throw new ApiError(404, 'Address not found');
  res.json({ success: true, data: { item } });
});
exports.remove = asyncHandler(async (req, res) => {
  await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ success: true });
});
