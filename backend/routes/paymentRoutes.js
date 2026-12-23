const router = require('express').Router();
const ctrl = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
router.post('/upi/place-order', protect, ctrl.placeUpiOrder);
router.post('/razorpay/create-order', protect, ctrl.createRazorpayOrder);
router.post('/razorpay/verify', protect, ctrl.verifyRazorpayPayment);
router.post('/razorpay/release-coupon', protect, ctrl.releaseRazorpayCoupon);
router.post('/razorpay/webhook', ctrl.razorpayWebhook);
module.exports = router;
