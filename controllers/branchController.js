const { Branch } = require('../models');
const asyncHandler = require('../lib/asyncHandler');

function readBranch(body) {
  return {
    name: String(body.name || '').trim(),
    location: body.location ? String(body.location).trim() : null,
    isActive: body.isActive === 'on' || body.isActive === 'true' || body.isActive === '1'
  };
}

exports.list = asyncHandler(async (req, res) => {
  const branches = await Branch.findAll({ order: [['name', 'ASC']] });
  res.render('branches/list', { title: 'Branch Master', branches: branches.map((b) => b.toJSON()) });
});

exports.createForm = asyncHandler(async (req, res) => {
  res.render('branches/form', { title: 'Add Branch', mode: 'create', branch: null, formAction: '/branches', error: null });
});

exports.create = asyncHandler(async (req, res) => {
  const data = readBranch(req.body);
  if (!data.name) {
    return res.status(400).render('branches/form', { title: 'Add Branch', mode: 'create', branch: data, formAction: '/branches', error: 'Branch name is required.' });
  }
  try {
    await Branch.create(data);
    res.redirect('/branches?msg=' + encodeURIComponent('Branch created.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).render('branches/form', { title: 'Add Branch', mode: 'create', branch: data, formAction: '/branches', error: 'Branch name must be unique.' });
    }
    throw err;
  }
});

exports.editForm = asyncHandler(async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Branch not found.' });
  res.render('branches/form', { title: 'Edit Branch', mode: 'edit', branch: branch.toJSON(), formAction: '/branches/' + branch.id, error: null });
});

exports.update = asyncHandler(async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Branch not found.' });

  const data = readBranch(req.body);
  if (!data.name) {
    return res.status(400).render('branches/form', { title: 'Edit Branch', mode: 'edit', branch: Object.assign({}, branch.toJSON(), data, { id: branch.id }), formAction: '/branches/' + branch.id, error: 'Branch name is required.' });
  }
  try {
    await branch.update(data);
    res.redirect('/branches?msg=' + encodeURIComponent('Branch updated.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).render('branches/form', { title: 'Edit Branch', mode: 'edit', branch: Object.assign({}, branch.toJSON(), data, { id: branch.id }), formAction: '/branches/' + branch.id, error: 'Branch name must be unique.' });
    }
    throw err;
  }
});
