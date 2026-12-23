const router = require('express').Router();
const ctrl = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
router.get('/product/:productId', ctrl.getProductReviews);
router.post('/', protect, ctrl.createReview);
module.exports = router;
