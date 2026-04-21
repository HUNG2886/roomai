const { getRedis } = require('../config/redis');
const env = require('../config/env');

const CACHE_PREFIX = 'cache:';
const JOB_RESULT_PREFIX = 'result:';

/**
 * Cache: keyed by request hash (image + style + model).
 * Lives CACHE_TTL_SECONDS (default 7 days).
 */
async function getCached(hash) {
  const raw = await getRedis().get(CACHE_PREFIX + hash);
  return raw ? safeParse(raw) : null;
}

async function setCached(hash, payload) {
  await getRedis().set(
    CACHE_PREFIX + hash,
    JSON.stringify(payload),
    'EX',
    env.CACHE_TTL_SECONDS
  );
}

/**
 * Job result: keyed by jobId (we use the request hash as jobId).
 * Lives JOB_TTL_SECONDS (default 24h) — enough for clients to poll.
 */
async function getJobResult(jobId) {
  const raw = await getRedis().get(JOB_RESULT_PREFIX + jobId);
  return raw ? safeParse(raw) : null;
}

async function setJobResult(jobId, payload) {
  await getRedis().set(
    JOB_RESULT_PREFIX + jobId,
    JSON.stringify(payload),
    'EX',
    env.JOB_TTL_SECONDS
  );
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch (_e) {
    return null;
  }
}

module.exports = {
  getCached,
  setCached,
  getJobResult,
  setJobResult,
  CACHE_PREFIX,
  JOB_RESULT_PREFIX,
};
