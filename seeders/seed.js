const { sequelize, AssetCategory, Branch, Employee, Asset, AssetTransaction } = require('../models');
const { AssetStatus, TransactionType } = require('../models/constants');

const DEFAULT_CATEGORIES = [
  { name: 'Laptop', description: 'Portable computer' },
  { name: 'Mobile Phone', description: 'Cell phone / smartphone' },
  { name: 'Tablet', description: 'Tablet device' },
  { name: 'Desktop Computer', description: 'Desktop workstation' },
  { name: 'Monitor', description: 'External display' },
  { name: 'Printer', description: 'Printing device' },
  { name: 'Scanner', description: 'Document scanner' },
  { name: 'Modem', description: 'Network modem' },
  { name: 'Router', description: 'Network router' },
  { name: 'Screw Driver', description: 'Hand tool' },
  { name: 'Drill Machine', description: 'Power tool' },
  { name: 'Tool', description: 'General hand or power tool' },
  { name: 'Keyboard', description: 'Computer keyboard' },
  { name: 'Mouse', description: 'Computer mouse' },
  { name: 'Headset', description: 'Audio headset' },
  { name: 'Telephone', description: 'Desk telephone' },
  { name: 'Camera', description: 'Photo or video camera' },
  { name: 'Projector', description: 'Presentation projector' },
  { name: 'UPS', description: 'Uninterruptible power supply' },
  { name: 'Hard Disk', description: 'Storage device' },
  { name: 'Other', description: 'Other asset type' }
];

const DEFAULT_BRANCHES = [
  { name: 'Head Office', location: 'Main building' },
  { name: 'Branch - North', location: 'North region' },
  { name: 'Branch - South', location: 'South region' },
  { name: 'Branch - East', location: 'East region' },
  { name: 'Branch - West', location: 'West region' },
  { name: 'Warehouse', location: 'Central store' }
];

async function seed() {
  if ((await AssetCategory.count()) === 0) {
    await AssetCategory.bulkCreate(DEFAULT_CATEGORIES);
  }
  if ((await Branch.count()) === 0) {
    await Branch.bulkCreate(DEFAULT_BRANCHES);
  }
}

async function seedSample() {
  if ((await Employee.count()) === 0) {
    await Employee.bulkCreate([
      { employeeCode: 'EMP001', name: 'Asha Rao', email: 'asha.rao@example.com', phone: '9000000001', department: 'Engineering', designation: 'Software Engineer', isActive: true, joinDate: '2022-01-15' },
      { employeeCode: 'EMP002', name: 'Ravi Kumar', email: 'ravi.kumar@example.com', phone: '9000000002', department: 'Finance', designation: 'Accountant', isActive: true, joinDate: '2021-06-01' },
      { employeeCode: 'EMP003', name: 'Meena Iyer', email: 'meena.iyer@example.com', phone: '9000000003', department: 'Operations', designation: 'Operations Manager', isActive: false, joinDate: '2020-03-10', exitDate: '2025-12-31' }
    ]);
  }

  if ((await Asset.count()) === 0) {
    const laptop = await AssetCategory.findOne({ where: { name: 'Laptop' } });
    const phone = await AssetCategory.findOne({ where: { name: 'Mobile Phone' } });
    const drill = await AssetCategory.findOne({ where: { name: 'Drill Machine' } });
    const headOffice = await Branch.findOne({ where: { name: 'Head Office' } });
    const warehouse = await Branch.findOne({ where: { name: 'Warehouse' } });

    const created = await Asset.bulkCreate([
      { serialNumber: 'SN-LT-0001', name: 'Dell Latitude 5420', categoryId: laptop.id, make: 'Dell', model: 'Latitude 5420', purchaseDate: '2023-04-01', purchasePrice: 85000, branchId: headOffice.id, status: AssetStatus.IN_STOCK },
      { serialNumber: 'SN-LT-0002', name: 'HP ProBook 450', categoryId: laptop.id, make: 'HP', model: 'ProBook 450 G10', purchaseDate: '2024-01-15', purchasePrice: 72000, branchId: warehouse.id, status: AssetStatus.IN_STOCK },
      { serialNumber: 'SN-MB-0001', name: 'Samsung Galaxy S23', categoryId: phone.id, make: 'Samsung', model: 'Galaxy S23', purchaseDate: '2023-08-20', purchasePrice: 45000, branchId: headOffice.id, status: AssetStatus.IN_STOCK },
      { serialNumber: 'SN-DR-0001', name: 'Bosch Cordless Drill', categoryId: drill.id, make: 'Bosch', model: 'GSR 18V-28', purchaseDate: '2022-11-05', purchasePrice: 6500, branchId: warehouse.id, status: AssetStatus.IN_STOCK }
    ], { returning: true });

    for (const asset of created) {
      await AssetTransaction.create({
        assetId: asset.id,
        type: TransactionType.PURCHASE,
        eventDate: asset.purchaseDate || new Date().toISOString().slice(0, 10),
        remarks: 'Asset purchased.'
      });
    }
  }
}

if (require.main === module) {
  (async () => {
    await sequelize.authenticate();
    await sequelize.sync();
    await seed();
    await seedSample();
    console.log('Seed completed.');
    await sequelize.close();
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { seed, seedSample };
