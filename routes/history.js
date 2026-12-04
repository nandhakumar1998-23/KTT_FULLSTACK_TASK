const express = require('express');
const router = express.Router();
const c = require('../controllers/historyController');

router.get('/', c.index);

module.exports = router;
