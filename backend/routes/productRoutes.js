const router = require('express').Router();
const ctrl = require('../controllers/productController');
router.get('/', ctrl.listProducts);
router.get('/:slug', ctrl.getProductBySlug);
module.exports = router;
