const { Queue } = require('bullmq');
const { createConnection } = require('../config/redis');

const QUEUE_NAME = 'room-generation';
const JOB_NAME = 'generate';

let queue;
let connection;

function getQueue() {
  if (!queue) {
    connection = createConnection('queue');
    queue = new Queue(QUEUE_NAME, {
      connection,
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { age: 60 * 60, count: 1000 },
        removeOnFail: { age: 60 * 60 * 24 },
      },
    });
  }
  return queue;
}

/**
 * Add a generation job. Pass a `jobId` (we use the request hash) so BullMQ
 * deduplicates: if a job with the same id is already queued or running,
 * this add is a no-op. Combined with the cache layer, this prevents
 * duplicate AI API spend for identical concurrent requests.
 */
async function addGenerateJob({ jobId, payload }) {
  return getQueue().add(JOB_NAME, payload, { jobId });
}

async function closeQueue() {
  if (queue) {
    await queue.close().catch(() => {});
    queue = null;
  }
  if (connection) {
    await connection.quit().catch(() => {});
    connection = null;
  }
}

module.exports = {
  QUEUE_NAME,
  JOB_NAME,
  getQueue,
  addGenerateJob,
  closeQueue,
};
