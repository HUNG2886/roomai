const express = require('express');
const { getResult } = require('../controllers/result.controller');

const router = express.Router();

router.get('/result/:jobId', getResult);

module.exports = router;
