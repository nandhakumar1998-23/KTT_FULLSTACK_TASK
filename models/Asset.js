module.exports = (sequelize, DataTypes) => {
  const Asset = sequelize.define(
    'Asset',
    {
      serialNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
      name: { type: DataTypes.STRING, allowNull: false },
      categoryId: { type: DataTypes.INTEGER, allowNull: false },
      make: { type: DataTypes.STRING, allowNull: true },
      model: { type: DataTypes.STRING, allowNull: true },
      purchaseDate: { type: DataTypes.DATEONLY, allowNull: true },
      purchasePrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      warrantyExpiry: { type: DataTypes.DATEONLY, allowNull: true },
      branchId: { type: DataTypes.INTEGER, allowNull: true },
      currentEmployeeId: { type: DataTypes.INTEGER, allowNull: true },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'IN_STOCK' },
      remarks: { type: DataTypes.TEXT, allowNull: true },
      scrappedAt: { type: DataTypes.DATE, allowNull: true },
      scrapReason: { type: DataTypes.TEXT, allowNull: true }
    },
    { tableName: 'assets' }
  );
  return Asset;
};
