const express = require('express');
const router = express.Router();
const c = require('../controllers/issueController');

router.get('/', c.index);
router.post('/', c.issue);

module.exports = router;
