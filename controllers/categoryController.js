const { AssetCategory } = require('../models');
const asyncHandler = require('../lib/asyncHandler');

function readCategory(body) {
  return {
    name: String(body.name || '').trim(),
    description: body.description ? String(body.description).trim() : null,
    isActive: body.isActive === 'on' || body.isActive === 'true' || body.isActive === '1'
  };
}

exports.list = asyncHandler(async (req, res) => {
  const categories = await AssetCategory.findAll({ order: [['name', 'ASC']] });
  res.render('categories/list', { title: 'Asset Category Master', categories: categories.map((c) => c.toJSON()) });
});

exports.createForm = asyncHandler(async (req, res) => {
  res.render('categories/form', { title: 'Add Asset Category', mode: 'create', category: null, formAction: '/categories', error: null });
});

exports.create = asyncHandler(async (req, res) => {
  const data = readCategory(req.body);
  if (!data.name) {
    return res.status(400).render('categories/form', { title: 'Add Asset Category', mode: 'create', category: data, formAction: '/categories', error: 'Category name is required.' });
  }
  try {
    await AssetCategory.create(data);
    res.redirect('/categories?msg=' + encodeURIComponent('Category created.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).render('categories/form', { title: 'Add Asset Category', mode: 'create', category: data, formAction: '/categories', error: 'Category name must be unique.' });
    }
    throw err;
  }
});

exports.editForm = asyncHandler(async (req, res) => {
  const category = await AssetCategory.findByPk(req.params.id);
  if (!category) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Category not found.' });
  res.render('categories/form', { title: 'Edit Asset Category', mode: 'edit', category: category.toJSON(), formAction: '/categories/' + category.id, error: null });
});

exports.update = asyncHandler(async (req, res) => {
  const category = await AssetCategory.findByPk(req.params.id);
  if (!category) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Category not found.' });

  const data = readCategory(req.body);
  if (!data.name) {
    return res.status(400).render('categories/form', { title: 'Edit Asset Category', mode: 'edit', category: Object.assign({}, category.toJSON(), data, { id: category.id }), formAction: '/categories/' + category.id, error: 'Category name is required.' });
  }
  try {
    await category.update(data);
    res.redirect('/categories?msg=' + encodeURIComponent('Category updated.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).render('categories/form', { title: 'Edit Asset Category', mode: 'edit', category: Object.assign({}, category.toJSON(), data, { id: category.id }), formAction: '/categories/' + category.id, error: 'Category name must be unique.' });
    }
    throw err;
  }
});
