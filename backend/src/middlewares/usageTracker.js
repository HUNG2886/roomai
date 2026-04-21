const { getRedis } = require('../config/redis');
const env = require('../config/env');

/**
 * Redis-backed per-IP daily quota.
 *
 * Key format:  usage:{ip}:{YYYY-MM-DD}
 * TTL:         set to the number of seconds until UTC midnight.
 *
 * The key naturally rolls over each day. Replacing this with a sliding
 * window or a token bucket is straightforward — the callers only use
 * `dailyQuota` (middleware), `incrementUsage`, and `getUsage`.
 */

function todayKey(ip) {
  const date = new Date().toISOString().slice(0, 10);
  return `usage:${ip}:${date}`;
}

function secondsUntilMidnightUtc() {
  const now = new Date();
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );
  return Math.max(1, Math.ceil((nextMidnight - now.getTime()) / 1000));
}

async function getUsage(ip) {
  const key = todayKey(ip);
  const count = Number(await getRedis().get(key)) || 0;
  return {
    limit: env.DAILY_REQUEST_LIMIT,
    used: count,
    remaining: Math.max(0, env.DAILY_REQUEST_LIMIT - count),
    resetInSeconds: secondsUntilMidnightUtc(),
    resetAt: new Date(
      Date.now() + secondsUntilMidnightUtc() * 1000
    ).toISOString(),
  };
}

/**
 * Atomically increment the counter and ensure it has a TTL. Returns the
 * post-increment count so the caller can react accordingly.
 */
async function incrementUsage(ip) {
  const key = todayKey(ip);
  const ttl = secondsUntilMidnightUtc();
  const redis = getRedis();
  const [incrRes] = await redis
    .multi()
    .incr(key)
    .expire(key, ttl, 'NX')
    .exec();
  return Number(incrRes[1]);
}

/**
 * Middleware: reject when the IP is out of daily quota.
 * This only reads the counter; increments happen in the controller after
 * validation + enqueue so that bad requests don't consume quota.
 */
async function dailyQuota(req, res, next) {
  try {
    const ip = req.ip || 'unknown';
    const usage = await getUsage(ip);
    if (usage.used >= usage.limit) {
      res.set('Retry-After', String(usage.resetInSeconds));
      return res.status(429).json({
        success: false,
        error: `Daily limit reached (${usage.limit} requests/day). Try again at ${usage.resetAt}.`,
        ...usage,
      });
    }
    req.usage = usage;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { dailyQuota, getUsage, incrementUsage };
