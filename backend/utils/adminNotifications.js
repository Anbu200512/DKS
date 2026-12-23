const Notification = require('../models/Notification');

async function createAdminNotification(req, { type='system', title, message, link, meta={}, dedupeKey, dedupeMs=0 }) {
  try {
    if (dedupeKey && dedupeMs > 0) {
      const since = new Date(Date.now() - dedupeMs);
      const exists = await Notification.findOne({ user: null, type, 'meta.dedupeKey': dedupeKey, createdAt: { $gte: since } }).select('_id');
      if (exists) return null;
    }
    const item = await Notification.create({ user: null, type, title, message, link, meta: { ...meta, ...(dedupeKey ? { dedupeKey } : {}) } });
    req?.app?.get('io')?.to('admins').emit('admin:notification', { item });
    return item;
  } catch { return null; }
}

async function emitAdminCount(req) {
  try {
    const count = await Notification.countDocuments({ user: null, readAt: { $exists: false } });
    req?.app?.get('io')?.to('admins').emit('admin:notification-count', { count });
  } catch {}
}

module.exports = { createAdminNotification, emitAdminCount };
