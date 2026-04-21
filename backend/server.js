const env = require('./src/config/env');
const express = require('express');
const cors = require('cors');

const logger = require('./src/utils/logger');
const requestLogger = require('./src/middlewares/logger');
const { globalLimiter } = require('./src/middlewares/rateLimiter');
const { sanitizeBody } = require('./src/middlewares/sanitize');
const errorHandler = require('./src/middlewares/errorHandler');

const generateRoomRoutes = require('./src/routes/generateRoom.routes');
const resultRoutes = require('./src/routes/result.routes');
const healthRoutes = require('./src/routes/health.routes');
const usageRoutes = require('./src/routes/usage.routes');

const { closeQueue } = require('./src/queues/generateRoomQueue');
const { closeAll: closeRedis } = require('./src/config/redis');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

const corsOrigin =
  env.CORS_ORIGIN === '*'
    ? true
    : env.CORS_ORIGIN.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
app.use(cors({ origin: corsOrigin, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeBody);
app.use(requestLogger);
app.use(globalLimiter);

app.use('/health', healthRoutes);
app.use('/usage', usageRoutes);
app.use('/api', generateRoomRoutes);
app.use('/api', resultRoutes);

app.use((_req, res) =>
  res.status(404).json({ success: false, error: 'Route not found' })
);
app.use(errorHandler);

if (!env.REPLICATE_API_TOKEN) {
  logger.warn(
    'REPLICATE_API_TOKEN is not set. /api/generate-room will fail until it is configured.'
  );
}

const server = app.listen(env.PORT, () => {
  logger.info(`RoomAI API listening on http://localhost:${env.PORT}`, {
    env: env.NODE_ENV,
    storage: env.STORAGE_DRIVER,
    model: env.REPLICATE_MODEL_VERSION,
  });

  if (env.RUN_WORKER_INLINE) {
    const { startWorker } = require('./src/workers/generateRoomWorker');
    startWorker();
    logger.warn(
      'RUN_WORKER_INLINE=true — worker is running inside the API process. ' +
        'For production, run `node worker.js` as a separate process.'
    );
  }
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down...`);
  server.close(() => logger.info('HTTP server closed'));
  try {
    await closeQueue();
    await closeRedis();
  } catch (err) {
    logger.error('Error during shutdown', { error: err.message });
  }
  setTimeout(() => process.exit(0), 500).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', {
    reason: reason?.message || String(reason),
  });
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { error: err.message, stack: err.stack });
});

module.exports = app;
