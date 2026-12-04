const { Asset, AssetCategory, Branch, Employee } = require('../models');
const { AssetStatus } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

exports.scrapped = asyncHandler(async (req, res) => {
  const assets = await Asset.findAll({
    where: { status: AssetStatus.SCRAPPED },
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' },
      { model: Employee, as: 'currentEmployee' }
    ],
    order: [['scrappedAt', 'DESC'], ['id', 'DESC']]
  });

  res.render('reports/scrapped', { title: 'Scrapped Assets Report', assets: assets.map((a) => a.toJSON()) });
});
