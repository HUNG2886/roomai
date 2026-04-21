const env = require('../config/env');
const logger = require('../utils/logger');

const { resizeImage } = require('../services/imageService');
const {
  buildPrompt,
  buildNegativePrompt,
  isSupportedStyle,
  SUPPORTED_STYLES,
} = require('../services/promptService');
const { hashRequest } = require('../services/hashService');
const { putImage } = require('../services/storageService');
const { getCached, setJobResult } = require('../services/cacheService');

const { addGenerateJob } = require('../queues/generateRoomQueue');
const { incrementUsage } = require('../middlewares/usageTracker');
const { sanitizeStyle } = require('../middlewares/sanitize');

/**
 * POST /api/generate-room
 *
 * Flow:
 *   1. Validate + sanitize inputs (file, style).
 *   2. Resize with Sharp.
 *   3. Hash (image + style + model) → use as cache key AND BullMQ job id.
 *   4. Cache hit  → return cached image_url immediately (no AI cost).
 *   5. Cache miss → upload input, queue job, return 202 with job_id.
 */
async function generateRoom(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, error: 'Missing "image" file.' });
    }

    const style = sanitizeStyle(req.body?.style);
    if (!style) {
      return res.status(400).json({
        success: false,
        error: 'Missing "style" field.',
        supported_styles: SUPPORTED_STYLES,
      });
    }
    if (!isSupportedStyle(style)) {
      return res.status(400).json({
        success: false,
        error: `Unsupported style "${style}".`,
        supported_styles: SUPPORTED_STYLES,
      });
    }

    const resized = await resizeImage(req.file.buffer);

    const hash = hashRequest({
      buffer: resized.buffer,
      style,
      model: env.REPLICATE_MODEL_VERSION,
    });

    const ip = req.ip || 'unknown';

    const cached = await getCached(hash);
    if (cached && cached.status === 'done' && cached.image_url) {
      logger.info('Cache hit for generation request', { hash, style, ip });
      // Refresh the short-lived result key so clients can still poll by jobId.
      await setJobResult(hash, cached);
      const used = await incrementUsage(ip);
      return res.status(200).json({
        success: true,
        job_id: hash,
        status: 'done',
        image_url: cached.image_url,
        cached: true,
        usage: {
          used,
          limit: env.DAILY_REQUEST_LIMIT,
          remaining: Math.max(0, env.DAILY_REQUEST_LIMIT - used),
        },
      });
    }

    const { url: imageUrl, driver } = await putImage(
      resized.buffer,
      resized.mimeType
    );
    logger.info('Stored input image', {
      driver,
      hash,
      bytes: resized.bytes,
      dims: `${resized.width}x${resized.height}`,
    });

    const prompt = buildPrompt(style);
    const negativePrompt = buildNegativePrompt();

    await setJobResult(hash, {
      status: 'processing',
      queued_at: new Date().toISOString(),
    });

    await addGenerateJob({
      jobId: hash,
      payload: { hash, imageUrl, prompt, negativePrompt, style },
    });

    const used = await incrementUsage(ip);

    logger.info('Queued generation job', { jobId: hash, style, ip, used });

    return res.status(202).json({
      success: true,
      job_id: hash,
      status: 'processing',
      poll_url: `/api/result/${hash}`,
      usage: {
        used,
        limit: env.DAILY_REQUEST_LIMIT,
        remaining: Math.max(0, env.DAILY_REQUEST_LIMIT - used),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { generateRoom };
