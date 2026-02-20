const Budget      = require('../models/Budget');
const Transaction = require('../models/Transaction');

// GET /api/budgets?month=2025-02
exports.getBudgets = async (req, res) => {
  try {
    const { month } = req.query;
    const budgets = await Budget.find({ user: req.user._id, $or: [{ month }, { month: null }] });

    // Enrich with current spending
    const [y, m] = (month || new Date().toISOString().slice(0, 7)).split('-');
    const start  = new Date(y, m - 1, 1);
    const end    = new Date(y, m, 1);

    const spending = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]);

    const spendMap = spending.reduce((a, s) => { a[s._id] = s.spent; return a; }, {});

    const enriched = budgets.map(b => ({
      ...b.toObject(),
      spent: spendMap[b.category] || 0,
      pct: b.amount ? Math.round(((spendMap[b.category] || 0) / b.amount) * 100) : 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

// POST /api/budgets — upsert
exports.setBudget = async (req, res) => {
  try {
    const { category, amount, month } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month: month || null },
      { amount },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: budget });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

// DELETE /api/budgets/:category
exports.deleteBudget = async (req, res) => {
  try {
    await Budget.findOneAndDelete({ user: req.user._id, category: req.params.category });
    res.json({ success: true, message: 'Budget removed' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
