const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const v = require('../validators/authValidators');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'Too many attempts, please try later.' } });
const forgotLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { success: false, message: 'Too many reset requests, please try later.' } });
const otpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { success: false, message: 'Too many attempts, please try later.' } });

router.post('/register', authLimiter, validate(v.registerSchema), ctrl.register);
router.post('/login', authLimiter, validate(v.loginSchema), ctrl.login);
router.post('/google', authLimiter, validate(v.googleSchema), ctrl.googleAuth);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.patch('/profile', protect, ctrl.updateProfile);
router.post('/change-password', protect, ctrl.changePassword);
router.post('/verify-email', validate(v.verifySchema), ctrl.verifyEmail);
router.post('/forgot-password', forgotLimiter, validate(v.forgotSchema), ctrl.forgotPassword);
router.post('/verify-reset-otp', otpLimiter, validate(v.verifyResetOtpSchema), ctrl.verifyResetOtp);
router.post('/reset-password', otpLimiter, validate(v.resetSchema), ctrl.resetPassword);

module.exports = router;
