const multer = require('multer');
const env = require('../config/env');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_IMAGE_SIZE_MB * 1024 * 1024,
    files: 1,
    fields: 10,
    parts: 20,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error(
        `Unsupported file type "${file.mimetype}". Only JPG and PNG are allowed.`
      );
      err.status = 400;
      return cb(err, false);
    }
    cb(null, true);
  },
});

module.exports = upload;
