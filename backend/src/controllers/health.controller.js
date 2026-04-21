const { getRedis } = require('../config/redis');
const env = require('../config/env');

async function health(_req, res) {
  let redisOk = false;
  try {
    redisOk = (await getRedis().ping()) === 'PONG';
  } catch (_e) {
    redisOk = false;
  }

  const status = redisOk ? 'ok' : 'degraded';
  res.status(redisOk ? 200 : 503).json({
    success: redisOk,
    status,
    service: 'RoomAI',
    uptime_seconds: Math.round(process.uptime()),
    env: env.NODE_ENV,
    redis: redisOk,
    replicate_configured: Boolean(env.REPLICATE_API_TOKEN),
    storage: env.STORAGE_DRIVER,
    model: env.REPLICATE_MODEL_VERSION,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { health };
