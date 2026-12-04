module.exports = (sequelize, DataTypes) => {
  const AssetTransaction = sequelize.define(
    'AssetTransaction',
    {
      assetId: { type: DataTypes.INTEGER, allowNull: false },
      type: { type: DataTypes.STRING, allowNull: false },
      employeeId: { type: DataTypes.INTEGER, allowNull: true },
      reason: { type: DataTypes.TEXT, allowNull: true },
      remarks: { type: DataTypes.TEXT, allowNull: true },
      eventDate: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW }
    },
    { tableName: 'asset_transactions' }
  );
  return AssetTransaction;
};
