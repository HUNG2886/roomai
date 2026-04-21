const express = require('express');
const { getMyUsage } = require('../controllers/usage.controller');

const router = express.Router();

router.get('/', getMyUsage);

module.exports = router;
