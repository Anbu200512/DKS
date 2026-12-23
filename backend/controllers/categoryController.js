const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
exports.listCategories = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.type) filter.type = req.query.type;
  const items = await Category.find(filter).sort({ order: 1, name: 1 });
  res.json({ success: true, data: { items } });
});
