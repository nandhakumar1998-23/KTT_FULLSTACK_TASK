Asset Management
================

A Node.js web application to track company assets used by employees. Tangible items such as laptops, cell phones, modems, tools, drill machines, and more.

Stack
-----

- Node.js with Express
- PostgreSQL
- Sequelize ORM
- Jade view engine
- Bootstrap
- DataTables.net
- Font Awesome
- Custom CSS

Features
--------

- Employee Master: add, edit, view employees; filter active or inactive; search by name, code, email, phone, department; toggle active status.
- Asset Master: add, edit, view assets; filter by asset type; search by name, make, model, serial number; identify each asset by unique id and serial number; scrapped assets hidden.
- Asset Category Master: manage hardware types such as Laptop, Mobile Phone, Screw Driver, Drill Machine, Modem.
- Branch Master: manage branches used for stock totals.
- Stock View: bird's-eye view of assets ready to issue; totals by branch; grand total value in footer.
- Issue Asset: issue an in-stock asset to an active employee.
- Return Asset: return an issued asset; capture reason such as upgrade, repair, resignation, damage.
- Scrap Asset: mark an asset obsolete; scrapped assets are hidden from every page except reports.
- Asset History: full timeline from purchase to scrap.
- Scrapped Assets report.
- Dashboard with summary counts and recent activity.

Getting started
---------------

1. Install dependencies.

   npm install

2. Create a PostgreSQL database, for example `asset_management`, and a user with rights to create tables.

3. Configure environment variables. Copy `.env.example` to `.env` and adjust. The app reads:

   PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_LOGGING

4. Create tables and seed default categories, branches, and sample data.

   npm run seed

5. Start the server.

   npm start

6. Open http://localhost:3000

On startup the app runs `sequelize.sync()` and seeds default asset categories and branches if the tables are empty. `npm run seed` additionally inserts sample employees and assets.

Project structure
-----------------

- `app.js` Express application wiring
- `server.js` startup, database sync, seed
- `config/database.js` Sequelize PostgreSQL connection
- `models/` Employee, Asset, AssetCategory, Branch, AssetTransaction
- `controllers/` request handlers
- `routes/` route definitions
- `views/` Jade templates
- `public/css/style.css` custom styling
- `public/js/main.js` DataTables initialization
- `seeders/seed.js` default and sample data

Notes
-----

No hashtag comments are used in source. No emoji are used. Icons are provided by Font Awesome. All tables are rendered with DataTables and styled with Bootstrap.
