module.exports = (sequelize, DataTypes) => {
  const Employee = sequelize.define(
    'Employee',
    {
      employeeCode: { type: DataTypes.STRING, allowNull: false, unique: true },
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: true },
      phone: { type: DataTypes.STRING, allowNull: true },
      department: { type: DataTypes.STRING, allowNull: true },
      designation: { type: DataTypes.STRING, allowNull: true },
      branchId: { type: DataTypes.INTEGER, allowNull: true },
      joinDate: { type: DataTypes.DATEONLY, allowNull: true },
      exitDate: { type: DataTypes.DATEONLY, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    },
    { tableName: 'employees' }
  );
  return Employee;
};
