const dotenv = require('dotenv');
dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim()).filter(Boolean),
  mongoUri: process.env.MONGODB_URI || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : (process.env.NODE_ENV || 'development') === 'production',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  fromEmail: process.env.FROM_EMAIL || 'care@dksgifts.com',
};

env.validate = () => {
  if (env.nodeEnv !== 'production') return;
  const weakSecrets = ['dev_access_secret', 'dev_refresh_secret'];
  if (!env.mongoUri) throw new Error('MONGODB_URI is required in production');
  if ([env.jwtAccessSecret, env.jwtRefreshSecret].some((secret) => !secret || secret.length < 32 || weakSecrets.includes(secret)) || env.jwtAccessSecret === env.jwtRefreshSecret) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct, randomly generated values of at least 32 characters');
  }
  if (!env.cookieSecure) throw new Error('COOKIE_SECURE must be enabled in production');
  for (const origin of env.clientUrls) {
    if (new URL(origin).protocol !== 'https:') throw new Error('CLIENT_URL origins must use HTTPS in production');
  }
};

module.exports = env;
