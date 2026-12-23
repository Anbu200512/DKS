const jwt = require('jsonwebtoken');
const env = require('../config/env');

const signAccessToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpires, algorithm: 'HS256' });
const signRefreshToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role, tokenVersion: user.tokenVersion || 0 }, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpires, algorithm: 'HS256' });
const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret, { algorithms: ['HS256'] });

function setAuthCookies(res, accessToken, refreshToken) {
  const base = { httpOnly: true, sameSite: 'lax', secure: env.cookieSecure, path: '/' };
  res.cookie('accessToken', accessToken, { ...base, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.cookie('logged_in', '1', { httpOnly: false, sameSite: 'lax', secure: env.cookieSecure, path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
}

function clearAuthCookies(res) {
  const base = { httpOnly: true, sameSite: 'lax', secure: env.cookieSecure, path: '/' };
  res.clearCookie('accessToken', base);
  res.clearCookie('refreshToken', base);
  res.clearCookie('logged_in', { httpOnly: false, sameSite: 'lax', secure: env.cookieSecure, path: '/' });
}

module.exports = { signAccessToken, signRefreshToken, verifyRefreshToken, setAuthCookies, clearAuthCookies };
