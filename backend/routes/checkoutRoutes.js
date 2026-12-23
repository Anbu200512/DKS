const router = require('express').Router();
const ctrl = require('../controllers/checkoutController');
const { protect } = require('../middleware/authMiddleware');
router.use(protect);
router.get('/summary', ctrl.getSummary);
router.post('/apply-coupon', ctrl.applyCoupon);
module.exports = router;
