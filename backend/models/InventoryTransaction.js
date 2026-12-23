const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
  type: { type: String, enum: ['adjustment','sale','restock','cancel_restore','return_restore'], required: true },
  quantity: { type: Number, required: true },
  beforeStock: Number,
  afterStock: Number,
  note: String,
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
module.exports = mongoose.model('InventoryTransaction', schema);
