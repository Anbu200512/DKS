const router = require('express').Router();
const ctrl = require('../controllers/galleryController');

router.get('/', ctrl.getPublicGallery);

module.exports = router;
