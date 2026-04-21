const { getUsage } = require('../middlewares/usageTracker');

/**
 * GET /usage
 *
 * Returns the caller's current quota usage for today.
 */
async function getMyUsage(req, res, next) {
  try {
    const ip = req.ip || 'unknown';
    const usage = await getUsage(ip);
    res.status(200).json({ success: true, ip, ...usage });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyUsage };
