const { Op } = require('sequelize');
const { Employee, Asset, AssetTransaction, AssetCategory, Branch } = require('../models');
const { AssetStatus, TransactionType } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

exports.index = asyncHandler(async (req, res) => {
  const employeeCount = await Employee.count();
  const activeEmployees = await Employee.count({ where: { isActive: true } });
  const inStock = await Asset.count({ where: { status: AssetStatus.IN_STOCK } });
  const issued = await Asset.count({ where: { status: AssetStatus.ISSUED } });
  const scrapped = await Asset.count({ where: { status: AssetStatus.SCRAPPED } });
  const categoryCount = await AssetCategory.count();
  const branchCount = await Branch.count();

  const totalStockValueRaw = await Asset.sum('purchasePrice', { where: { status: AssetStatus.IN_STOCK } });
  const totalStockValue = Math.round((Number(totalStockValueRaw) || 0) * 100) / 100;

  const recentRows = await AssetTransaction.findAll({
    where: { type: { [Op.not]: TransactionType.SCRAP } },
    include: [
      { model: Asset, as: 'asset' },
      { model: Employee, as: 'employee' }
    ],
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit: 30
  });

  const recent = recentRows
    .map((t) => t.toJSON())
    .filter((t) => !t.asset || t.asset.status !== AssetStatus.SCRAPPED)
    .slice(0, 8);

  res.render('index', {
    title: 'Dashboard',
    stats: {
      employeeCount,
      activeEmployees,
      inStock,
      issued,
      scrapped,
      categoryCount,
      branchCount,
      totalStockValue
    },
    recent
  });
});
