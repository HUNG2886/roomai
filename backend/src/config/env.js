require('dotenv').config();

/**
 * Centralized, typed environment configuration.
 * All env access elsewhere in the app MUST go through this module.
 */
const env = {
  // Server
  PORT: Number(process.env.PORT) || 4000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_FILE: process.env.LOG_FILE || '',
  RUN_WORKER_INLINE: process.env.RUN_WORKER_INLINE === 'true',

  // CORS: '*' to allow any origin, or a comma-separated list of origins.
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // Replicate
  REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN || '',
  REPLICATE_MODEL_VERSION:
    process.env.REPLICATE_MODEL_VERSION || 'adirik/interior-design',

  // Redis
  REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',

  // Quotas & cache
  DAILY_REQUEST_LIMIT: Number(process.env.DAILY_REQUEST_LIMIT) || 5,
  CACHE_TTL_SECONDS: Number(process.env.CACHE_TTL_SECONDS) || 60 * 60 * 24 * 7,
  JOB_TTL_SECONDS: Number(process.env.JOB_TTL_SECONDS) || 60 * 60 * 24,

  // Upload
  MAX_IMAGE_SIZE_MB: Number(process.env.MAX_IMAGE_SIZE_MB) || 5,

  // Worker
  WORKER_CONCURRENCY: Number(process.env.WORKER_CONCURRENCY) || 2,

  // Storage: 'memory' (data URI -> Replicate) | 's3'
  STORAGE_DRIVER: (process.env.STORAGE_DRIVER || 'memory').toLowerCase(),
  S3_BUCKET: process.env.S3_BUCKET || '',
  S3_REGION: process.env.S3_REGION || '',
  S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID || '',
  S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY || '',
  S3_PUBLIC_BASE_URL: process.env.S3_PUBLIC_BASE_URL || '',
};

module.exports = env;
