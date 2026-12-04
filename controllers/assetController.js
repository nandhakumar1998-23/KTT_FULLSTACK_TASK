const { Op } = require('sequelize');
const { sequelize, Asset, AssetCategory, Branch, Employee, AssetTransaction } = require('../models');
const { AssetStatus, TransactionType } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

function toNullable(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function toNumber(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function readAsset(body) {
  return {
    serialNumber: String(body.serialNumber || '').trim(),
    name: String(body.name || '').trim(),
    categoryId: toNumber(body.categoryId, null),
    make: toNullable(body.make),
    model: toNullable(body.model),
    purchaseDate: toNullable(body.purchaseDate),
    purchasePrice: toNumber(body.purchasePrice, 0),
    warrantyExpiry: toNullable(body.warrantyExpiry),
    branchId: toNumber(body.branchId, null),
    remarks: toNullable(body.remarks)
  };
}

async function loadCategories() {
  return AssetCategory.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
}

async function loadBranches() {
  return Branch.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
}

function buildListWhere(query) {
  const where = { status: { [Op.not]: AssetStatus.SCRAPPED } };
  const q = (query.q || '').trim();
  const categoryId = query.categoryId;
  const status = query.status;

  if (categoryId) where.categoryId = Number(categoryId);
  if (status === AssetStatus.IN_STOCK || status === AssetStatus.ISSUED) where.status = status;

  if (q) {
    const like = '%' + q + '%';
    where[Op.or] = [
      { name: { [Op.iLike]: like } },
      { make: { [Op.iLike]: like } },
      { model: { [Op.iLike]: like } },
      { serialNumber: { [Op.iLike]: like } }
    ];
  }

  return { where, q, categoryId: categoryId || '', status: status || '' };
}

exports.list = asyncHandler(async (req, res) => {
  const built = buildListWhere(req.query);
  const assets = await Asset.findAll({
    where: built.where,
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' },
      { model: Employee, as: 'currentEmployee' }
    ],
    order: [['id', 'ASC']]
  });

  res.render('assets/list', {
    title: 'Asset Master',
    assets: assets.map((a) => a.toJSON()),
    categories: (await loadCategories()).map((c) => c.toJSON()),
    filters: { q: built.q, categoryId: built.categoryId, status: built.status }
  });
});

exports.createForm = asyncHandler(async (req, res) => {
  res.render('assets/form', {
    title: 'Add Asset',
    mode: 'create',
    asset: null,
    categories: (await loadCategories()).map((c) => c.toJSON()),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/assets',
    error: null
  });
});

exports.create = asyncHandler(async (req, res) => {
  const data = readAsset(req.body);

  if (!data.serialNumber) return reRenderCreate(res, req, 'Serial number is required.');
  if (!data.name) return reRenderCreate(res, req, 'Asset name is required.');
  if (!data.categoryId) return reRenderCreate(res, req, 'Asset category is required.');

  const category = await AssetCategory.findByPk(data.categoryId);
  if (!category) return reRenderCreate(res, req, 'Selected asset category does not exist.');

  const duplicate = await Asset.findOne({ where: { serialNumber: data.serialNumber } });
  if (duplicate) return reRenderCreate(res, req, 'Serial number must be unique.');

  const transaction = await sequelize.transaction();
  try {
    const asset = await Asset.create(Object.assign({}, data, { status: AssetStatus.IN_STOCK }), { transaction });
    await AssetTransaction.create(
      {
        assetId: asset.id,
        type: TransactionType.PURCHASE,
        eventDate: data.purchaseDate || new Date().toISOString().slice(0, 10),
        remarks: 'Asset purchased.'
      },
      { transaction }
    );
    await transaction.commit();
    res.redirect('/assets/' + asset.id + '?msg=' + encodeURIComponent('Asset created.') + '&type=success');
  } catch (err) {
    await transaction.rollback();
    if (err.name === 'SequelizeUniqueConstraintError') return reRenderCreate(res, req, 'Serial number must be unique.');
    throw err;
  }
});

async function reRenderCreate(res, req, error) {
  res.status(400).render('assets/form', {
    title: 'Add Asset',
    mode: 'create',
    asset: readAsset(req.body),
    categories: (await loadCategories()).map((c) => c.toJSON()),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/assets',
    error
  });
}

exports.view = asyncHandler(async (req, res) => {
  const asset = await Asset.findByPk(req.params.id, {
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' },
      { model: Employee, as: 'currentEmployee' },
      {
        model: AssetTransaction,
        as: 'transactions',
        include: [{ model: Employee, as: 'employee' }]
      }
    ]
  });

  if (!asset) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Asset not found.' });
  if (asset.status === AssetStatus.SCRAPPED) return res.redirect('/reports/scrapped');

  const json = asset.toJSON();
  json.transactions = (json.transactions || []).slice().sort((a, b) => {
    const da = String(a.eventDate || '') + String(a.createdAt || '') + String(a.id || '');
    const db = String(b.eventDate || '') + String(b.createdAt || '') + String(b.id || '');
    return da.localeCompare(db);
  });

  res.render('assets/view', { title: 'Asset', asset: json });
});

exports.editForm = asyncHandler(async (req, res) => {
  const asset = await Asset.findByPk(req.params.id);
  if (!asset) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Asset not found.' });
  if (asset.status === AssetStatus.SCRAPPED) return res.redirect('/reports/scrapped');

  res.render('assets/form', {
    title: 'Edit Asset',
    mode: 'edit',
    asset: asset.toJSON(),
    categories: (await loadCategories()).map((c) => c.toJSON()),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/assets/' + asset.id,
    error: null
  });
});

exports.update = asyncHandler(async (req, res) => {
  const asset = await Asset.findByPk(req.params.id);
  if (!asset) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Asset not found.' });
  if (asset.status === AssetStatus.SCRAPPED) return res.redirect('/reports/scrapped');

  const data = readAsset(req.body);

  if (!data.serialNumber) return reRenderEdit(res, req, asset, 'Serial number is required.');
  if (!data.name) return reRenderEdit(res, req, asset, 'Asset name is required.');
  if (!data.categoryId) return reRenderEdit(res, req, asset, 'Asset category is required.');

  const duplicate = await Asset.findOne({ where: { serialNumber: data.serialNumber, id: { [Op.not]: asset.id } } });
  if (duplicate) return reRenderEdit(res, req, asset, 'Serial number must be unique.');

  try {
    await asset.update(data);
    res.redirect('/assets/' + asset.id + '?msg=' + encodeURIComponent('Asset updated.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') return reRenderEdit(res, req, asset, 'Serial number must be unique.');
    throw err;
  }
});

async function reRenderEdit(res, req, asset, error) {
  res.status(400).render('assets/form', {
    title: 'Edit Asset',
    mode: 'edit',
    asset: Object.assign({}, asset.toJSON(), readAsset(req.body), { id: asset.id, status: asset.status }),
    categories: (await loadCategories()).map((c) => c.toJSON()),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/assets/' + asset.id,
    error
  });
}
