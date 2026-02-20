const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  amount:   { type: Number, required: true, min: 0 },
  month:    { type: String },  // YYYY-MM, null = applies to all months
}, { timestamps: true });

BudgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', BudgetSchema);
