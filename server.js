const app = require('./app');
const { sequelize } = require('./models');
const { seed } = require('./seeders/seed');

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seed();
    app.listen(PORT, () => {
      console.log('Asset Management listening on port ' + PORT);
    });
  } catch (err) {
    console.error('Unable to start server:', err);
    process.exit(1);
  }
}

start();
