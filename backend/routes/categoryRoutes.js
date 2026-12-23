const router = require('express').Router();
const ctrl = require('../controllers/categoryController');
router.get('/', ctrl.listCategories);
module.exports = router;
