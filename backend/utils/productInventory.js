const availableStock = (product) => Number(product?.stock || 0);
const unitPrice = (product) => Number(product?.price || 0);
const reserveProductStock = async (Product, item) => {
  const product = item.product;
  return Product.findOneAndUpdate(
    { _id: product._id, stock: { $gte: item.quantity }, isActive: true },
    { $inc: { stock: -item.quantity } },
    { returnDocument: 'after' }
  );
};
const restoreOrderInventory = async (Order, Product, InventoryTransaction, order, createdBy = null) => {
  if (!order || order.inventoryRestoredAt || (!order.inventoryReservedAt && order.paymentStatus !== 'Successful')) return false;
  const restoredAt = new Date();
  const claimedOrder = await Order.findOneAndUpdate(
    { _id: order._id, inventoryRestoredAt: null, $or: [{ inventoryReservedAt: { $ne: null } }, { paymentStatus: 'Successful' }] },
    { $set: { inventoryRestoredAt: restoredAt } },
    { returnDocument: 'after' }
  );
  if (!claimedOrder) return false;
  for (const item of order.items || []) {
    const quantity = Number(item.quantity || 0);
    if (!quantity) continue;
    const product = await Product.findById(item.product);
    if (!product) continue;
    const before = Number(product.stock || 0);
    product.stock += quantity;
    await product.save();
    if (InventoryTransaction) {
      await InventoryTransaction.create({ product: product._id, type: 'cancel_restore', quantity, beforeStock: before, afterStock: before + quantity, note: `Restored from order ${order.orderNumber}`, ...(createdBy ? { createdBy } : {}) });
    }
  }
  order.inventoryRestoredAt = restoredAt;
  return true;
};

module.exports = { availableStock, unitPrice, reserveProductStock, restoreOrderInventory };
