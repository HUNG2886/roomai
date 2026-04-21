const express = require('express');

const upload = require('../middlewares/upload');
const { generateLimiter } = require('../middlewares/rateLimiter');
const { dailyQuota } = require('../middlewares/usageTracker');
const { generateRoom } = require('../controllers/generateRoom.controller');

const router = express.Router();

router.post(
  '/generate-room',
  generateLimiter,
  dailyQuota,
  upload.single('image'),
  generateRoom
);

module.exports = router;
