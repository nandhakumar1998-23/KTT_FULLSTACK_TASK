const express = require('express');
const router = express.Router();
const c = require('../controllers/scrapController');

router.get('/', c.index);
router.post('/', c.scrap);

module.exports = router;
