const { Asset, AssetCategory, Branch } = require('../models');
const { AssetStatus } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

exports.index = asyncHandler(async (req, res) => {
  const stock = await Asset.findAll({
    where: { status: AssetStatus.IN_STOCK },
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' }
    ],
    order: [['id', 'ASC']]
  });

  const items = stock.map((a) => a.toJSON());

  const branchMap = {};
  let grandTotal = 0;
  let grandCount = 0;

  items.forEach((a) => {
    const branchName = (a.branch && a.branch.name) || 'Unassigned';
    const value = Number(a.purchasePrice) || 0;
    if (!branchMap[branchName]) branchMap[branchName] = { branchName, count: 0, totalValue: 0 };
    branchMap[branchName].count += 1;
    branchMap[branchName].totalValue = round2(branchMap[branchName].totalValue + value);
    grandTotal = round2(grandTotal + value);
    grandCount += 1;
  });

  const byBranch = Object.keys(branchMap)
    .sort()
    .map((name) => branchMap[name]);

  res.render('stock/index', {
    title: 'Stock View',
    items,
    byBranch,
    grandTotal,
    grandCount
  });
});
