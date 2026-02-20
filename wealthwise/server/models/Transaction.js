const mongoose = require('mongoose');

const CATEGORIES = [
  'Food', 'Transport', 'Housing', 'Health', 'Shopping',
  'Education', 'Utilities', 'Investment', 'Salary', 'Freelance', 'Other'
];

const TransactionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:     { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, enum: CATEGORIES, required: true },
  amount:   { type: Number, required: true, min: 0 },
  desc:     { type: String, required: true, trim: true, maxlength: 200 },
  date:     { type: Date, default: Date.now },
  tags:     [{ type: String }],
  note:     { type: String, maxlength: 500 },
}, { timestamps: true });

// Compound index for fast monthly queries
TransactionSchema.index({ user: 1, date: -1 });
TransactionSchema.index({ user: 1, type: 1, date: -1 });

module.exports = mongoose.model('Transaction', TransactionSchema);
