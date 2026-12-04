const { Op } = require('sequelize');
const { Employee, Branch, Asset, AssetCategory } = require('../models');
const { AssetStatus } = require('../models/constants');
const asyncHandler = require('../lib/asyncHandler');

function toNullable(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function readEmployee(body) {
  return {
    employeeCode: String(body.employeeCode || '').trim(),
    name: String(body.name || '').trim(),
    email: toNullable(body.email),
    phone: toNullable(body.phone),
    department: toNullable(body.department),
    designation: toNullable(body.designation),
    branchId: body.branchId ? Number(body.branchId) : null,
    joinDate: toNullable(body.joinDate),
    exitDate: toNullable(body.exitDate),
    isActive: body.isActive === 'on' || body.isActive === 'true' || body.isActive === '1'
  };
}

async function loadBranches() {
  return Branch.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
}

exports.list = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const status = req.query.status || 'all';
  const where = {};

  if (status === 'active') where.isActive = true;
  if (status === 'inactive') where.isActive = false;

  if (q) {
    const like = '%' + q + '%';
    where[Op.or] = [
      { name: { [Op.iLike]: like } },
      { employeeCode: { [Op.iLike]: like } },
      { email: { [Op.iLike]: like } },
      { phone: { [Op.iLike]: like } },
      { department: { [Op.iLike]: like } }
    ];
  }

  const employees = await Employee.findAll({
    where,
    include: [{ model: Branch, as: 'branch' }],
    order: [['name', 'ASC']]
  });

  res.render('employees/list', {
    title: 'Employee Master',
    employees: employees.map((e) => e.toJSON()),
    filters: { q, status }
  });
});

exports.createForm = asyncHandler(async (req, res) => {
  res.render('employees/form', {
    title: 'Add Employee',
    mode: 'create',
    employee: null,
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/employees',
    error: null
  });
});

exports.create = asyncHandler(async (req, res) => {
  const data = readEmployee(req.body);

  if (!data.employeeCode) return reRenderCreate(res, req, 'Employee code is required.');
  if (!data.name) return reRenderCreate(res, req, 'Employee name is required.');

  try {
    const employee = await Employee.create(data);
    res.redirect('/employees/' + employee.id + '?msg=' + encodeURIComponent('Employee created.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return reRenderCreate(res, req, 'Employee code must be unique.');
    }
    throw err;
  }
});

async function reRenderCreate(res, req, error) {
  res.status(400).render('employees/form', {
    title: 'Add Employee',
    mode: 'create',
    employee: readEmployee(req.body),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/employees',
    error
  });
}

exports.view = asyncHandler(async (req, res) => {
  const employee = await Employee.findByPk(req.params.id, {
    include: [
      { model: Branch, as: 'branch' },
      {
        model: Asset,
        as: 'issuedAssets',
        required: false,
        where: { status: AssetStatus.ISSUED },
        include: [{ model: AssetCategory, as: 'category' }]
      }
    ]
  });

  if (!employee) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Employee not found.' });

  res.render('employees/view', { title: 'Employee', employee: employee.toJSON() });
});

exports.editForm = asyncHandler(async (req, res) => {
  const employee = await Employee.findByPk(req.params.id);
  if (!employee) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Employee not found.' });

  res.render('employees/form', {
    title: 'Edit Employee',
    mode: 'edit',
    employee: employee.toJSON(),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/employees/' + employee.id,
    error: null
  });
});

exports.update = asyncHandler(async (req, res) => {
  const employee = await Employee.findByPk(req.params.id);
  if (!employee) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Employee not found.' });

  const data = readEmployee(req.body);

  if (!data.employeeCode) return reRenderEdit(res, req, employee, 'Employee code is required.');
  if (!data.name) return reRenderEdit(res, req, employee, 'Employee name is required.');

  try {
    await employee.update(data);
    res.redirect('/employees/' + employee.id + '?msg=' + encodeURIComponent('Employee updated.') + '&type=success');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return reRenderEdit(res, req, employee, 'Employee code must be unique.');
    }
    throw err;
  }
});

async function reRenderEdit(res, req, employee, error) {
  res.status(400).render('employees/form', {
    title: 'Edit Employee',
    mode: 'edit',
    employee: Object.assign({}, employee.toJSON(), readEmployee(req.body), { id: employee.id }),
    branches: (await loadBranches()).map((b) => b.toJSON()),
    formAction: '/employees/' + employee.id,
    error
  });
}

exports.toggleActive = asyncHandler(async (req, res) => {
  const employee = await Employee.findByPk(req.params.id);
  if (!employee) return res.status(404).render('error', { title: 'Not found', status: 404, message: 'Employee not found.' });

  await employee.update({ isActive: !employee.isActive });
  res.redirect('/employees?msg=' + encodeURIComponent('Employee status updated.') + '&type=success');
});
