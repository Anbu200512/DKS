const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

async function protect(req, res, next) {
  try {
    const token = req.cookies?.accessToken || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    if (!token) throw new ApiError(401, 'Authentication required');
    const payload = jwt.verify(token, env.jwtAccessSecret, { algorithms: ['HS256'] });
    const user = await User.findById(payload.sub).select('-password');
    if (!user || user.isBlocked) throw new ApiError(401, 'Invalid or blocked account');
    req.user = user;
    next();
  } catch (err) {
    next(new ApiError(401, err.message || 'Authentication failed'));
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new ApiError(403, 'Access denied'));
    next();
  };
}

module.exports = { protect, authorize };
