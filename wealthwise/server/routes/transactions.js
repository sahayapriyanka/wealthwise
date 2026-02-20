const express = require('express');
const r = express.Router();
const { getTransactions, addTransaction, updateTransaction, deleteTransaction, getSummary } = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

r.use(protect);
r.get('/summary', getSummary);
r.get('/', getTransactions);
r.post('/', addTransaction);
r.put('/:id', updateTransaction);
r.delete('/:id', deleteTransaction);

module.exports = r;
