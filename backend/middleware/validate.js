const ApiError = require('../utils/ApiError');

module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) return next(new ApiError(400, 'Validation failed', result.error.flatten()));
  req.validated = result.data;
  next();
};
