const { Op } = require('sequelize');
const { sequelize, Asset, AssetCategory, Branch, Employee, AssetTransaction } = require('../models');
const { AssetStatus, TransactionType } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

async function loadCandidates() {
  const assets = await Asset.findAll({
    where: { status: { [Op.not]: AssetStatus.SCRAPPED } },
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' },
      { model: Employee, as: 'currentEmployee' }
    ],
    order: [['id', 'ASC']]
  });
  return assets.map((a) => a.toJSON());
}

exports.index = asyncHandler(async (req, res) => {
  res.render('scrap/index', { title: 'Scrap Asset', assets: await loadCandidates(), error: null, form: {} });
});

exports.scrap = asyncHandler(async (req, res) => {
  const assetId = Number(req.body.assetId);
  const scrapDate = req.body.scrapDate || new Date().toISOString().slice(0, 10);
  const reason = req.body.reason ? String(req.body.reason).trim() : null;
  const remarks = req.body.remarks ? String(req.body.remarks).trim() : null;

  const renderError = async (message) => {
    return res.status(400).render('scrap/index', {
      title: 'Scrap Asset',
      assets: await loadCandidates(),
      error: message,
      form: { assetId: req.body.assetId, scrapDate, reason, remarks }
    });
  };

  if (!assetId) return renderError('Please select an asset to scrap.');

  const asset = await Asset.findByPk(assetId);
  if (!asset) return renderError('Selected asset does not exist.');
  if (asset.status === AssetStatus.SCRAPPED) return renderError('Selected asset is already scrapped.');

  const previousEmployeeId = asset.currentEmployeeId;

  const transaction = await sequelize.transaction();
  try {
    await asset.update(
      { status: AssetStatus.SCRAPPED, currentEmployeeId: null, scrappedAt: scrapDate, scrapReason: reason },
      { transaction }
    );
    await AssetTransaction.create(
      { assetId: asset.id, type: TransactionType.SCRAP, employeeId: previousEmployeeId, reason, eventDate: scrapDate, remarks },
      { transaction }
    );
    await transaction.commit();
    res.redirect('/scrap?msg=' + encodeURIComponent('Asset marked as scrapped.') + '&type=success');
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
});
