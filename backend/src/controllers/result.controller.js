const { getJobResult } = require('../services/cacheService');

/**
 * GET /api/result/:jobId
 *
 * Returns:
 *   { status: "processing", image_url: "" }                  // still in queue
 *   { status: "done", image_url: "https://..." }              // finished
 *   { status: "failed", image_url: "", error: "..." }         // worker errored
 *
 * 404 is returned only when the key is missing (expired or never existed).
 */
async function getResult(req, res, next) {
  try {
    const jobId = String(req.params.jobId || '')
      .replace(/[^a-f0-9]/gi, '')
      .slice(0, 64);

    if (!jobId) {
      return res
        .status(400)
        .json({ success: false, error: 'Invalid job id.' });
    }

    const result = await getJobResult(jobId);
    if (!result) {
      return res.status(404).json({
        success: false,
        status: 'not_found',
        error: 'Job not found or expired.',
      });
    }

    return res.status(200).json({
      success: true,
      status: result.status || 'processing',
      image_url: result.image_url || '',
      ...(result.error ? { error: result.error } : {}),
      ...(result.prediction_id
        ? { prediction_id: result.prediction_id }
        : {}),
      ...(result.completed_at ? { completed_at: result.completed_at } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getResult };
