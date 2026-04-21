/**
 * Standalone worker entry point.
 *
 * Run it in its own process so API uptime is independent of the long-running
 * Replicate calls:
 *
 *     node worker.js
 *
 * Scale horizontally by running multiple copies. Redis deduplicates jobs
 * by jobId (the request hash), so concurrent duplicate requests still only
 * cost one Replicate call.
 */

require('./src/config/env');
const logger = require('./src/utils/logger');
const { startWorker } = require('./src/workers/generateRoomWorker');

const worker = startWorker();
logger.info('RoomAI worker process started');

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down worker...`);
  try {
    await worker.close();
  } catch (err) {
    logger.error('Error during worker shutdown', { error: err.message });
  } finally {
    process.exit(0);
  }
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
