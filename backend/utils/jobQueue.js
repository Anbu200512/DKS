const BackgroundJob = require('../models/BackgroundJob');
const OccasionReminder = require('../models/OccasionReminder');
const User = require('../models/User');
const { sendMail } = require('./email');

const MAX_ATTEMPTS = 5;
const STALE_LOCK_MS = 5 * 60 * 1000;
let timer;
let running = false;
let reminderSweepAt = 0;

async function enqueueEmail(message) {
  return BackgroundJob.create({ type: 'email', payload: message });
}

async function processOne() {
  const now = new Date();
  const job = await BackgroundJob.findOneAndUpdate({
    $or: [
      { status: 'pending', runAt: { $lte: now } },
      { status: 'processing', lockedAt: { $lt: new Date(now.getTime() - STALE_LOCK_MS) } },
    ],
  }, { $set: { status: 'processing', lockedAt: now }, $inc: { attempts: 1 } }, { sort: { runAt: 1, createdAt: 1 }, returnDocument: 'after' });
  if (!job) return false;
  try {
    if (job.type !== 'email') throw new Error(`Unknown background job type: ${job.type}`);
    await sendMail(job.payload);
    await BackgroundJob.updateOne({ _id: job._id, status: 'processing' }, { $set: { status: 'done' }, $unset: { lockedAt: 1, lastError: 1 } });
  } catch (error) {
    const failed = job.attempts >= MAX_ATTEMPTS;
    const delay = Math.min(60, 2 ** job.attempts) * 60 * 1000;
    await BackgroundJob.updateOne({ _id: job._id, status: 'processing' }, { $set: {
      status: failed ? 'failed' : 'pending', runAt: new Date(Date.now() + delay), lastError: String(error.message || error).slice(0, 1000),
    }, $unset: { lockedAt: 1 } });
    console.error(`[JOB:${job.type}] ${failed ? 'permanently failed' : 'will retry'}:`, error.message);
  }
  return true;
}

async function enqueueDueReminders() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const year = today.getFullYear();
  const reminders = await OccasionReminder.find({ isActive: true, lastNotifiedYear: { $ne: year } }).limit(500).lean();
  for (const reminder of reminders) {
    const original = new Date(reminder.date);
    const target = new Date(year, original.getMonth(), original.getDate());
    if (target < today) target.setFullYear(year + 1);
    const notifyOn = new Date(target);
    notifyOn.setDate(notifyOn.getDate() - Math.max(0, Number(reminder.notifyDaysBefore) || 0));
    if (notifyOn.getTime() !== today.getTime()) continue;
    const user = await User.findById(reminder.user).select('email name').lean();
    if (!user?.email) continue;
    await enqueueEmail({
      to: user.email,
      subject: `A reminder: ${reminder.title}`,
      text: `${reminder.title} is coming up on ${target.toLocaleDateString()}.`,
      html: `<p>Hello ${String(user.name || 'there').replace(/[&<>"']/g, '')},</p><p>${String(reminder.title).replace(/[&<>"']/g, '')} (${String(reminder.occasion).replace(/[&<>"']/g, '')}) is coming up on ${target.toLocaleDateString()}${reminder.recipientName ? ` for ${String(reminder.recipientName).replace(/[&<>"']/g, '')}` : ''}.</p>`,
    });
    await OccasionReminder.updateOne({ _id: reminder._id, lastNotifiedYear: { $ne: year } }, { $set: { lastNotifiedYear: year } });
  }
}

function startJobWorker() {
  if (timer) return;
  timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      for (let i = 0; i < 10 && await processOne(); i++);
      if (Date.now() - reminderSweepAt > 60_000) {
        reminderSweepAt = Date.now();
        await enqueueDueReminders();
      }
    }
    catch (error) { console.error('[JOB_WORKER]', error.message); }
    finally { running = false; }
  }, 1000);
  timer.unref?.();
}

module.exports = { enqueueEmail, startJobWorker };
