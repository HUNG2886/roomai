const rateLimit = require('express-rate-limit');

/**
 * Burst-protection limiters. These are the first line of defense; the
 * Redis-backed daily quota in `usageTracker.js` is the second.
 */

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please slow down and try again in a minute.',
  },
});

const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many generation requests. Please wait a minute.',
  },
});

module.exports = { globalLimiter, generateLimiter };
