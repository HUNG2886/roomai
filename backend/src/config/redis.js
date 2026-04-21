const IORedis = require('ioredis');
const env = require('./env');
const logger = require('../utils/logger');

/**
 * Create a fresh Redis connection configured for both general commands and
 * BullMQ blocking commands (`maxRetriesPerRequest: null` is required).
 *
 * Use `getRedis()` for shared client traffic (cache reads, usage counters).
 * Use `createConnection()` to get a dedicated connection for Queue / Worker
 * (BullMQ must not share a connection with blocking consumers).
 */
function createConnection(name = 'default') {
  const conn = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: false,
  });
  conn.on('error', (err) =>
    logger.error(`Redis[${name}] error: ${err.message}`)
  );
  conn.on('connect', () => logger.info(`Redis[${name}] connected`));
  conn.on('end', () => logger.warn(`Redis[${name}] connection closed`));
  return conn;
}

let shared;
function getRedis() {
  if (!shared) shared = createConnection('shared');
  return shared;
}

async function closeAll() {
  if (shared) {
    await shared.quit().catch(() => {});
    shared = null;
  }
}

module.exports = { getRedis, createConnection, closeAll };
