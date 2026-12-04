const { sequelize, Asset, AssetCategory, Branch, Employee, AssetTransaction } = require('../models');
const { AssetStatus, TransactionType, ReturnReasons } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

async function loadIssued() {
  const issued = await Asset.findAll({
    where: { status: AssetStatus.ISSUED },
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' },
      { model: Employee, as: 'currentEmployee' }
    ],
    order: [['id', 'ASC']]
  });
  return issued.map((a) => a.toJSON());
}

exports.index = asyncHandler(async (req, res) => {
  res.render('return/index', {
    title: 'Return Asset',
    issued: await loadIssued(),
    reasons: ReturnReasons,
    error: null,
    form: {}
  });
});

exports.returnAsset = asyncHandler(async (req, res) => {
  const assetId = Number(req.body.assetId);
  const returnDate = req.body.returnDate || new Date().toISOString().slice(0, 10);
  const reason = req.body.reason ? String(req.body.reason).trim() : null;
  const remarks = req.body.remarks ? String(req.body.remarks).trim() : null;

  const renderError = async (message) => {
    return res.status(400).render('return/index', {
      title: 'Return Asset',
      issued: await loadIssued(),
      reasons: ReturnReasons,
      error: message,
      form: { assetId: req.body.assetId, returnDate, reason, remarks }
    });
  };

  if (!assetId) return renderError('Please select an asset to return.');

  const asset = await Asset.findByPk(assetId);
  if (!asset) return renderError('Selected asset does not exist.');
  if (asset.status !== AssetStatus.ISSUED) return renderError('Selected asset is not currently issued.');

  const previousEmployeeId = asset.currentEmployeeId;

  const transaction = await sequelize.transaction();
  try {
    await asset.update({ status: AssetStatus.IN_STOCK, currentEmployeeId: null }, { transaction });
    await AssetTransaction.create(
      {
        assetId: asset.id,
        type: TransactionType.RETURN,
        employeeId: previousEmployeeId,
        reason,
        eventDate: returnDate,
        remarks
      },
      { transaction }
    );
    await transaction.commit();
    res.redirect('/return?msg=' + encodeURIComponent('Asset returned to stock.') + '&type=success');
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
});
