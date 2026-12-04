const express = require('express');
const router = express.Router();
const c = require('../controllers/returnController');

router.get('/', c.index);
router.post('/', c.returnAsset);

module.exports = router;
