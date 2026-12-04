const { Op } = require('sequelize');
const { Asset, AssetCategory, Branch, Employee, AssetTransaction } = require('../models');
const asyncHandler = require('../lib/asyncHandler');

exports.index = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const assetId = req.query.assetId;

  const assetWhere = {};
  if (q) {
    const like = '%' + q + '%';
    assetWhere[Op.or] = [
      { name: { [Op.iLike]: like } },
      { make: { [Op.iLike]: like } },
      { model: { [Op.iLike]: like } },
      { serialNumber: { [Op.iLike]: like } }
    ];
  }

  const assets = await Asset.findAll({
    where: assetWhere,
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' }
    ],
    order: [['name', 'ASC']]
  });

  let asset = null;
  let transactions = [];

  if (assetId) {
    asset = await Asset.findByPk(assetId, {
      include: [
        { model: AssetCategory, as: 'category' },
        { model: Branch, as: 'branch' },
        { model: Employee, as: 'currentEmployee' }
      ]
    });

    if (asset) {
      const rows = await AssetTransaction.findAll({
        where: { assetId: asset.id },
        include: [{ model: Employee, as: 'employee' }]
      });
      transactions = rows.map((t) => t.toJSON()).sort((a, b) => {
        const ka = String(a.eventDate || '') + '|' + String(a.createdAt || '') + '|' + String(a.id || '');
        const kb = String(b.eventDate || '') + '|' + String(b.createdAt || '') + '|' + String(b.id || '');
        return ka.localeCompare(kb);
      });
      asset = asset.toJSON();
    }
  }

  res.render('history/index', {
    title: 'Asset History',
    assets: assets.map((a) => a.toJSON()),
    asset,
    transactions,
    filters: { q, assetId: assetId || '' }
  });
});
