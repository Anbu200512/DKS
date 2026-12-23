const router = require('express').Router();
const ctrl = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
router.use(protect);
router.get('/my', ctrl.myOrders);
router.patch('/:id/cancel', ctrl.cancelOrder);
router.get('/:id', ctrl.getOrder);
module.exports = router;
