const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = require('./Employee')(sequelize, DataTypes);
const AssetCategory = require('./AssetCategory')(sequelize, DataTypes);
const Branch = require('./Branch')(sequelize, DataTypes);
const Asset = require('./Asset')(sequelize, DataTypes);
const AssetTransaction = require('./AssetTransaction')(sequelize, DataTypes);

Employee.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });
Branch.hasMany(Employee, { foreignKey: 'branchId', as: 'employees' });

Asset.belongsTo(AssetCategory, { foreignKey: 'categoryId', as: 'category' });
AssetCategory.hasMany(Asset, { foreignKey: 'categoryId', as: 'assets' });

Asset.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });
Branch.hasMany(Asset, { foreignKey: 'branchId', as: 'assets' });

Asset.belongsTo(Employee, { foreignKey: 'currentEmployeeId', as: 'currentEmployee' });
Employee.hasMany(Asset, { foreignKey: 'currentEmployeeId', as: 'issuedAssets' });

AssetTransaction.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });
Asset.hasMany(AssetTransaction, { foreignKey: 'assetId', as: 'transactions' });

AssetTransaction.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });
Employee.hasMany(AssetTransaction, { foreignKey: 'employeeId', as: 'transactions' });

const db = {
  sequelize,
  Sequelize: sequelize.Sequelize,
  Employee,
  AssetCategory,
  Branch,
  Asset,
  AssetTransaction
};

module.exports = db;
