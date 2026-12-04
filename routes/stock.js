const express = require('express');
const router = express.Router();
const c = require('../controllers/stockController');

router.get('/', c.index);

module.exports = router;
