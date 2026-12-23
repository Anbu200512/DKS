const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/bulkOrderController');

const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many inquiries, please try again later.' },
});

router.post('/', createLimiter, ctrl.create);

module.exports = router;
