const router = require('express').Router();
const ctrl = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/states', ctrl.listStates);
router.get('/pricing/:state', ctrl.getPricing);
router.post('/calculate', protect, ctrl.calculate);
router.get('/admin/pricing', protect, authorize('admin'), ctrl.adminList);
router.put('/admin/pricing', protect, authorize('admin'), ctrl.adminSave);
module.exports = router;
