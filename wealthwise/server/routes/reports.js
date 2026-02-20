const express = require('express');
const r = express.Router();
const { downloadPDF, downloadCSV } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
r.use(protect);
r.get('/pdf', downloadPDF);
r.get('/csv', downloadCSV);
module.exports = r;
