const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter;
function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) return null;
  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: { user: env.smtpUser, pass: env.smtpPass },
    tls: { rejectUnauthorized: env.nodeEnv === 'production' },
  });
  return transporter;
}

async function sendMail({ to, subject, html, text }) {
  const tx = getTransporter();
  if (!tx) {
    console.log('[MAIL:FALLBACK]', { to, subject, text });
    return { sent: false, fallback: true };
  }
  const from = env.fromEmail || env.smtpUser;
  const info = await tx.sendMail({ from, to, subject, html, text });
  console.log('[MAIL:SENT]', { to, messageId: info.messageId });
  return { sent: true, messageId: info.messageId };
}

module.exports = { sendMail };
