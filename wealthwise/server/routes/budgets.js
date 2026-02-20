// routes/budgets.js
const express = require('express');
const r = express.Router();
const { getBudgets, setBudget, deleteBudget } = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');
r.use(protect);
r.get('/', getBudgets);
r.post('/', setBudget);
r.delete('/:category', deleteBudget);
module.exports = r;
