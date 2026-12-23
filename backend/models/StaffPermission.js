const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true, index: true },
  role: { type: String, enum: ['super_admin','product_manager','order_manager','inventory_manager','customer_support'], default: 'product_manager' },
  permissions: [{ type: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('StaffPermission', schema);
