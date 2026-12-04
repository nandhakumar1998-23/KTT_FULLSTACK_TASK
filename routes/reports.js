const express = require('express');
const router = express.Router();
const c = require('../controllers/reportsController');

router.get('/scrapped', c.scrapped);

module.exports = router;
