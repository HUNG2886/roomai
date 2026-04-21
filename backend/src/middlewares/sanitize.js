/**
 * Defensive input sanitizers. These are intentionally conservative: we only
 * accept a narrow charset for `style` and strip control characters from
 * free-form string fields. Combined with size limits on the request body,
 * this blunts most payload-based attacks.
 */

function sanitizeStyle(raw) {
  if (raw == null) return '';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

/**
 * Middleware: strip control chars and cap length on every string field in the
 * JSON/urlencoded body. Applied globally; multipart text fields are sanitized
 * the same way after Multer populates `req.body`.
 */
function sanitizeBody(req, _res, next) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    for (const [k, v] of Object.entries(req.body)) {
      if (typeof v === 'string') {
        // eslint-disable-next-line no-control-regex
        req.body[k] = v.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 500);
      }
    }
  }
  next();
}

module.exports = { sanitizeStyle, sanitizeBody };
