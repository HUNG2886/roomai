const crypto = require('crypto');

/**
 * Deterministic hash of a generation request. Identical (image + style + model)
 * produces the same hash, enabling Redis-based result caching and BullMQ job
 * deduplication.
 *
 * @param {{ buffer: Buffer, style: string, model?: string }} args
 * @returns {string} 32-char hex slice of a SHA-256 digest (128 bits, plenty unique).
 */
function hashRequest({ buffer, style, model }) {
  if (!Buffer.isBuffer(buffer)) {
    throw new Error('hashRequest: buffer required.');
  }
  const h = crypto.createHash('sha256');
  h.update(buffer);
  h.update('\x00');
  h.update(String(style || '').toLowerCase());
  h.update('\x00');
  h.update(String(model || 'default'));
  return h.digest('hex').slice(0, 32);
}

module.exports = { hashRequest };
