const router = require('express').Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const ctrl = require('../controllers/uploadController');
router.post('/image', protect, authorize('admin'), upload.single('image'), ctrl.uploadImage);
router.delete('/image', protect, authorize('admin'), ctrl.deleteProductImage);
router.post('/audio', protect, authorize('admin'), upload.single('audio'), ctrl.uploadAudio);
module.exports = router;
