const multer = require('multer');
const env = require('../config/env');
const logger = require('../utils/logger');

/**
 * Centralized error handler.
 * - Normalizes Multer, Axios, and ad-hoc `err.status` errors.
 * - Hides stack traces in production.
 * - Always returns `{ success: false, error: string }`.
 */
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, _next) {
  logger.error(`Error in ${req.method} ${req.originalUrl}: ${err.message}`, {
    stack: env.NODE_ENV !== 'production' ? err.stack : undefined,
  });

  if (err instanceof multer.MulterError) {
    const status =
      err.code === 'LIMIT_FILE_SIZE'
        ? 413
        : err.code === 'LIMIT_UNEXPECTED_FILE'
        ? 400
        : 400;
    return res.status(status).json({
      success: false,
      error:
        err.code === 'LIMIT_FILE_SIZE'
          ? `File too large. Max ${env.MAX_IMAGE_SIZE_MB}MB.`
          : `Upload error: ${err.message}`,
      code: err.code,
    });
  }

  if (err.code === 'ECONNABORTED' || /timeout/i.test(err.message || '')) {
    return res.status(504).json({
      success: false,
      error: 'Upstream request timed out. Please retry.',
    });
  }

  const status = Number(err.status || err.statusCode) || 500;
  return res.status(status).json({
    success: false,
    error: err.message || 'Internal server error',
  });
};
