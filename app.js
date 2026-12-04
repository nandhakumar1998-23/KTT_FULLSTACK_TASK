const path = require('path');
const express = require('express');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  res.locals.title = 'Asset Management';
  res.locals.msg = req.query.msg || null;
  res.locals.msgType = req.query.type || 'info';
  res.locals.currentPath = req.path;
  next();
});

app.use('/', require('./routes/index'));
app.use('/employees', require('./routes/employees'));
app.use('/assets', require('./routes/assets'));
app.use('/categories', require('./routes/categories'));
app.use('/branches', require('./routes/branches'));
app.use('/stock', require('./routes/stock'));
app.use('/issue', require('./routes/issue'));
app.use('/return', require('./routes/returnAsset'));
app.use('/scrap', require('./routes/scrap'));
app.use('/history', require('./routes/history'));
app.use('/reports', require('./routes/reports'));

app.use((req, res) => {
  res.status(404).render('error', { title: 'Not found', status: 404, message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).render('error', {
    title: 'Error',
    status: err.status || 500,
    message: err.message || 'Something went wrong.'
  });
});

module.exports = app;
