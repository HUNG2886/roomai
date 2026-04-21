const { Worker } = require('bullmq');
const env = require('../config/env');
const logger = require('../utils/logger');
const { createConnection } = require('../config/redis');
const { QUEUE_NAME } = require('../queues/generateRoomQueue');
const { generateRoomImage } = require('../services/replicateService');
const { setCached, setJobResult } = require('../services/cacheService');

/**
 * Start the BullMQ worker that actually calls Replicate.
 * Call this from `worker.js` (recommended) or enable
 * RUN_WORKER_INLINE=true to run it alongside the API server.
 */
function startWorker() {
  const connection = createConnection('worker');

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { hash, imageUrl, prompt, negativePrompt, style } = job.data;
      logger.info('Worker: processing job', { jobId: job.id, style });

      // Advertise "processing" state to clients polling /api/result/:jobId.
      await setJobResult(job.id, {
        status: 'processing',
        started_at: new Date().toISOString(),
      });

      const result = await generateRoomImage({
        imageUrl,
        prompt,
        negativePrompt,
      });

      const payload = {
        status: 'done',
        image_url: result.imageUrl,
        prediction_id: result.predictionId,
        style,
        completed_at: new Date().toISOString(),
      };

      // Persist both: result (short-lived, poll target) and cache (long-lived).
      await setJobResult(job.id, payload);
      if (hash) await setCached(hash, payload);

      logger.info('Worker: job done', {
        jobId: job.id,
        predictionId: result.predictionId,
      });
      return payload;
    },
    {
      connection,
      concurrency: env.WORKER_CONCURRENCY,
    }
  );

  worker.on('failed', async (job, err) => {
    logger.error('Worker: job failed', {
      jobId: job?.id,
      error: err?.message,
    });
    if (job?.id) {
      await setJobResult(job.id, {
        status: 'failed',
        error: err?.message || 'Unknown error',
        failed_at: new Date().toISOString(),
      }).catch((e) =>
        logger.error('Worker: failed to persist failure state', {
          error: e.message,
        })
      );
    }
  });

  worker.on('error', (err) => {
    logger.error('Worker error', { error: err.message });
  });

  worker.on('ready', () => {
    logger.info('Worker ready', {
      queue: QUEUE_NAME,
      concurrency: env.WORKER_CONCURRENCY,
    });
  });

  return worker;
}

module.exports = { startWorker };
