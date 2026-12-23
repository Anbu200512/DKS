const { enqueueEmail } = require('./jobQueue');

const money = (n) => `Rs. ${Number(n || 0).toFixed(2)}`;
const esc = (v='') => String(v).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function orderItemsHtml(order) {
  return (order.items || []).map((i) => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${esc(i.name)} x ${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${money(Number(i.price||0)*Number(i.quantity||0))}</td></tr>`).join('');
}

async function sendOrderEmail({ to, subject, heading, message, order }) {
  if (!to) return;
  const html = `<div style="font-family:Arial,sans-serif;color:#222;max-width:640px;margin:0 auto"><h2 style="margin-bottom:8px">${esc(heading)}</h2><p>${esc(message)}</p><p><strong>Order:</strong> ${esc(order.orderNumber)}<br/><strong>Status:</strong> ${esc(order.status)}<br/><strong>Total:</strong> ${money(order.total)}</p><table style="width:100%;border-collapse:collapse">${orderItemsHtml(order)}</table><p style="margin-top:16px;color:#666">Thank you for shopping with DKS.</p></div>`;
  const text = `${heading}
${message}
Order: ${order.orderNumber}
Status: ${order.status}
Total: ${money(order.total)}`;
  await enqueueEmail({ to, subject, html, text });
}

async function sendOrderPlacedEmail(order, user) {
  return sendOrderEmail({ to: user?.email, subject: `Order Confirmed - ${order.orderNumber}`, heading: 'Order Confirmed', message: 'We received your order and it is being processed.', order });
}

async function sendOrderStatusEmail(order, user) {
  return sendOrderEmail({ to: user?.email, subject: `Order Update - ${order.orderNumber}`, heading: 'Order Status Updated', message: `Your order status is now: ${order.status}.`, order });
}

module.exports = { sendOrderPlacedEmail, sendOrderStatusEmail };
