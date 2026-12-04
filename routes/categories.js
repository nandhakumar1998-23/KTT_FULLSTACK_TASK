const express = require('express');
const router = express.Router();
const c = require('../controllers/categoryController');

router.get('/', c.list);
router.get('/new', c.createForm);
router.post('/', c.create);
router.get('/:id/edit', c.editForm);
router.post('/:id', c.update);

module.exports = router;
