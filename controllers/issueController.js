const { sequelize, Asset, AssetCategory, Branch, Employee, AssetTransaction } = require('../models');
const { AssetStatus, TransactionType } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

async function loadFormData() {
  const available = await Asset.findAll({
    where: { status: AssetStatus.IN_STOCK },
    include: [
      { model: AssetCategory, as: 'category' },
      { model: Branch, as: 'branch' }
    ],
    order: [['id', 'ASC']]
  });
  const employees = await Employee.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  return { available: available.map((a) => a.toJSON()), employees: employees.map((e) => e.toJSON()) };
}

exports.index = asyncHandler(async (req, res) => {
  const data = await loadFormData();
  res.render('issue/index', { title: 'Issue Asset', available: data.available, employees: data.employees, error: null, form: {} });
});

exports.issue = asyncHandler(async (req, res) => {
  const assetId = Number(req.body.assetId);
  const employeeId = Number(req.body.employeeId);
  const issueDate = req.body.issueDate || new Date().toISOString().slice(0, 10);
  const remarks = req.body.remarks ? String(req.body.remarks).trim() : null;

  const renderError = async (message) => {
    const data = await loadFormData();
    return res.status(400).render('issue/index', {
      title: 'Issue Asset',
      available: data.available,
      employees: data.employees,
      error: message,
      form: { assetId: req.body.assetId, employeeId: req.body.employeeId, issueDate, remarks }
    });
  };

  if (!assetId) return renderError('Please select an asset to issue.');
  if (!employeeId) return renderError('Please select an employee.');

  const asset = await Asset.findByPk(assetId);
  if (!asset) return renderError('Selected asset does not exist.');
  if (asset.status !== AssetStatus.IN_STOCK) return renderError('Selected asset is not available in stock.');

  const employee = await Employee.findByPk(employeeId);
  if (!employee) return renderError('Selected employee does not exist.');
  if (!employee.isActive) return renderError('Selected employee is not active.');

  const transaction = await sequelize.transaction();
  try {
    await asset.update({ status: AssetStatus.ISSUED, currentEmployeeId: employee.id }, { transaction });
    await AssetTransaction.create(
      { assetId: asset.id, type: TransactionType.ISSUE, employeeId: employee.id, eventDate: issueDate, remarks },
      { transaction }
    );
    await transaction.commit();
    res.redirect('/issue?msg=' + encodeURIComponent('Asset issued to ' + employee.name + '.') + '&type=success');
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
});
