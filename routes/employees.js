const express = require('express');
const router = express.Router();
const c = require('../controllers/employeeController');

router.get('/', c.list);
router.get('/new', c.createForm);
router.post('/', c.create);
router.get('/:id', c.view);
router.get('/:id/edit', c.editForm);
router.post('/:id', c.update);
router.post('/:id/toggle-active', c.toggleActive);

module.exports = router;
