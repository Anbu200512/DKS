const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  sku: { type: String, default: '' },
  image: String,
  price: Number,
  quantity: Number,
  color: String,
  personalization: mongoose.Schema.Types.Mixed,
  giftWrap: Boolean,
  greetingCard: Boolean,
  message: String,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  orderNumber: { type: String, unique: true, index: true },
  items: [orderItemSchema],
  shippingAddress: { fullName: String, phone: String, line1: String, line2: String, area: String, city: String, state: String, pincode: String, country: String },
  status: { type: String, enum: ['Pending','Confirmed','Processing','Packed','Shipped','Out for Delivery','Delivered','Cancelled','Refunded','Return Requested'], default: 'Pending', index: true },
  statusHistory: [{ status: String, note: String, at: { type: Date, default: Date.now } }],
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  paymentStatus: { type: String, enum: ['Pending','Successful','Failed','Refunded','Partially Refunded'], default: 'Pending', index: true },
  subtotal: Number, giftWrapFee: { type: Number, default: 0 }, discount: { type: Number, default: 0 }, shipping: { type: Number, default: 0 }, tax: { type: Number, default: 0 }, total: Number,
  couponCode: String,
  deliveryPricingSnapshot: { state: String, calculatedCharge: Number, configuredAt: Date },
  couponMobile: { type: String, default: '' },
  deliveryMethod: { type: String, default: 'standard' },
  tracking: { courier: String, trackingNumber: String, url: String, estimatedDelivery: Date },
  invoiceUrl: String,
  notes: String,
  inventoryRestoredAt: { type: Date, default: null },
  inventoryReservedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
