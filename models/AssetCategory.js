module.exports = (sequelize, DataTypes) => {
  const AssetCategory = sequelize.define(
    'AssetCategory',
    {
      name: { type: DataTypes.STRING, allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    },
    { tableName: 'asset_categories' }
  );
  return AssetCategory;
};
