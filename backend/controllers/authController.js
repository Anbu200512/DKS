const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, verifyRefreshToken, setAuthCookies, clearAuthCookies } = require('../utils/tokens');
const { sendMail } = require('../utils/email');

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_SESSION_TTL_MS = 15 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const hashValue = (v) => crypto.createHash('sha256').update(String(v)).digest('hex');
const genOtp = () => String(Math.floor(100000 + Math.random() * 900000));
const genResetSession = () => crypto.randomBytes(32).toString('hex');
const clearPasswordReset = (user) => {
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.passwordResetOtpHash = undefined;
  user.passwordResetOtpExpires = undefined;
  user.passwordResetOtpAttempts = 0;
  user.passwordResetSessionHash = undefined;
  user.passwordResetSessionExpires = undefined;
};

const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

const sanitizeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, phone: user.phone, isVerified: user.isVerified });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'Email already registered');
  const verificationToken = crypto.randomBytes(24).toString('hex');
  const user = await User.create({ name, email, password, verificationToken });
  // Email sending wired in Phase 8/infra; token returned in dev for setup.
  res.status(201).json({ success: true, message: 'Registration successful. Please verify your email.', data: { user: sanitizeUser(user), verificationToken: process.env.NODE_ENV === 'development' ? verificationToken : undefined } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (user.isBlocked) throw new ApiError(403, 'Account is blocked');
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

exports.googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  let profile = null;

  if (credential && googleClient && env.googleClientId) {
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.googleClientId });
      const payload = ticket.getPayload();
      if (payload?.email) {
        profile = {
          email: payload.email.toLowerCase(),
          name: payload.name || payload.email.split('@')[0],
          googleId: payload.sub,
          avatar: payload.picture || '',
          emailVerified: !!payload.email_verified,
        };
      }
    } catch (e) {
      console.error('Google token verification failed:', e.message);
      if (env.nodeEnv === 'production') throw new ApiError(401, 'Invalid Google credential');
      throw new ApiError(401, `Google sign-in failed: ${e.message}`);
    }
  }

  // Dev fallback for local setup; production requires verified credential.
  if (!profile && env.nodeEnv !== 'production') {
    const { email, name, googleId, avatar } = req.body;
    if (email) profile = { email: email.toLowerCase(), name: name || email.split('@')[0], googleId: googleId || credential || `dev-${email}`, avatar: avatar || '', emailVerified: true };
  }

  if (!profile?.email) throw new ApiError(400, 'Valid Google sign-in required');

  let user = await User.findOne({ googleId: profile.googleId });
  if (!user) user = await User.findOne({ email: profile.email });
  if (user?.isBlocked) throw new ApiError(403, 'Account is blocked');
  if (!user) {
    user = await User.create({ name: profile.name, email: profile.email, googleId: profile.googleId, avatar: profile.avatar || '', isVerified: !!profile.emailVerified });
  } else {
    if (user.googleId && user.googleId !== profile.googleId) throw new ApiError(401, 'Google account does not match this user');
    if (!user.googleId) user.googleId = profile.googleId;
    if (profile.emailVerified) user.isVerified = true;
    if (profile.avatar && !user.avatar) user.avatar = profile.avatar;
    if (profile.name && !user.name) user.name = profile.name;
    await user.save();
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: sanitizeUser(req.user) } });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findById(req.user._id);
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  await user.save();
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user.password) throw new ApiError(400, 'Password change not available for this account');
  if (!(await user.comparePassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = newPassword;
  user.tokenVersion += 1;
  await user.save();
  clearAuthCookies(res);
  res.json({ success: true, message: 'Password changed. Please sign in again.' });
});

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) { clearAuthCookies(res); throw new ApiError(401, 'Refresh token missing'); }
  let payload;
  try { payload = verifyRefreshToken(token); } catch { clearAuthCookies(res); throw new ApiError(401, 'Invalid refresh token'); }
  const user = await User.findById(payload.sub);
  if (!user || user.isBlocked || (user.tokenVersion || 0) !== (payload.tokenVersion || 0)) { clearAuthCookies(res); throw new ApiError(401, 'Invalid refresh token'); }
  setAuthCookies(res, signAccessToken(user), signRefreshToken(user));
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

exports.logout = asyncHandler(async (req, res) => {
  clearAuthCookies(res);
  res.json({ success: true, message: 'Logged out' });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ verificationToken: token });
  if (!user) throw new ApiError(400, 'Invalid verification token');
  user.isVerified = true; user.verificationToken = undefined; await user.save();
  res.json({ success: true, message: 'Email verified' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, 'No account found with this email address');
  if (user.isBlocked) throw new ApiError(403, 'Account is blocked');

  const otp = genOtp();
  user.passwordResetOtpHash = hashValue(otp);
  user.passwordResetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
  user.passwordResetOtpAttempts = 0;
  user.passwordResetSessionHash = undefined;
  user.passwordResetSessionExpires = undefined;
  await user.save();

  try {
    await sendMail({
      to: user.email,
      subject: 'Your D-KartS password reset code',
      text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
      html: `<div style="font-family:Arial,sans-serif;color:#222"><h2>Password Reset Code</h2><p>Use this code to reset your D-KartS password:</p><p style="font-size:28px;font-weight:700;letter-spacing:4px">${otp}</p><p>This code expires in 10 minutes. If you did not request this, ignore this email.</p></div>`,
    });
  } catch (err) {
    console.error('[MAIL:ERROR]', err.message);
    clearPasswordReset(user);
    await user.save();
    throw new ApiError(500, 'Could not send reset email. Check SMTP settings.');
  }

  res.json({ success: true, message: 'A 6-digit verification code has been sent to your email.' });
});

exports.verifyResetOtp = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const otp = String(req.body.otp || '').trim();
  const user = await User.findOne({ email });
  if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpires) throw new ApiError(400, 'Invalid or expired code');
  if (user.passwordResetOtpExpires < new Date()) { clearPasswordReset(user); await user.save(); throw new ApiError(400, 'Code expired. Please request a new one.'); }
  if ((user.passwordResetOtpAttempts || 0) >= OTP_MAX_ATTEMPTS) { clearPasswordReset(user); await user.save(); throw new ApiError(429, 'Too many invalid attempts. Please request a new code.'); }
  if (user.passwordResetOtpHash !== hashValue(otp)) {
    user.passwordResetOtpAttempts = (user.passwordResetOtpAttempts || 0) + 1;
    await user.save();
    throw new ApiError(400, 'Invalid verification code');
  }

  const resetSession = genResetSession();
  user.passwordResetSessionHash = hashValue(resetSession);
  user.passwordResetSessionExpires = new Date(Date.now() + RESET_SESSION_TTL_MS);
  user.passwordResetOtpHash = undefined;
  user.passwordResetOtpExpires = undefined;
  user.passwordResetOtpAttempts = 0;
  await user.save();

  res.json({ success: true, message: 'Code verified', data: { resetSession } });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const resetSession = String(req.body.resetSession || '');
  const password = String(req.body.password || '');
  const confirmPassword = String(req.body.confirmPassword || '');
  if (password !== confirmPassword) throw new ApiError(400, 'Passwords do not match');

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.passwordResetSessionHash || !user.passwordResetSessionExpires) throw new ApiError(400, 'Invalid or expired reset session');
  if (user.passwordResetSessionExpires < new Date()) { clearPasswordReset(user); await user.save(); throw new ApiError(400, 'Reset session expired. Please request a new code.'); }
  if (user.passwordResetSessionHash !== hashValue(resetSession)) throw new ApiError(400, 'Invalid reset session');

  user.password = password;
  user.tokenVersion += 1;
  clearPasswordReset(user);
  await user.save();
  clearAuthCookies(res);
  res.json({ success: true, message: 'Password reset successful. Please sign in.' });
});
