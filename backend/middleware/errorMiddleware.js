const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  if (err.name === 'MulterError') {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file is too large' : 'Invalid upload';
  } else if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400;
    message = 'Invalid request data';
  } else if (status >= 500) {
    message = 'Internal server error';
  }
  if (process.env.NODE_ENV !== 'test') console.error(err);
  res.status(status).json({ success: false, message, details: status < 500 ? err.details : undefined, stack: process.env.NODE_ENV === 'development' ? err.stack : undefined });
}

module.exports = { notFound, errorHandler };
