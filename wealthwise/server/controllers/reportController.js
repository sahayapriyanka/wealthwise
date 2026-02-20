const Transaction = require('../models/Transaction');
const Budget      = require('../models/Budget');
const { generateFinancePDF } = require('../utils/pdfGenerator');

// GET /api/reports/pdf?month=2025-02
exports.downloadPDF = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [y, m] = month.split('-');
    const start  = new Date(y, m - 1, 1);
    const end    = new Date(y, m, 1);

    const transactions = await Transaction.find({ user: req.user._id, date: { $gte: start, $lt: end } }).sort({ date: -1 });

    const [income, expense] = [
      transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    ];

    const catMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
    const categoryBreakdown = Object.entries(catMap).map(([_id, total]) => ({ _id, total })).sort((a, b) => b.total - a.total);

    const budgets = await Budget.find({ user: req.user._id }).lean();
    const spendMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { spendMap[t.category] = (spendMap[t.category] || 0) + t.amount; });
    const enrichedBudgets = budgets.map(b => ({ ...b, spent: spendMap[b.category] || 0, pct: b.amount ? Math.round((spendMap[b.category] || 0) / b.amount * 100) : 0 }));

    generateFinancePDF({
      user: req.user,
      month,
      summary: { income, expense, savingsRate: income ? ((income - expense) / income * 100).toFixed(1) : 0, categoryBreakdown },
      transactions,
      budgets: enrichedBudgets,
    }, res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/reports/csv?month=2025-02
exports.downloadCSV = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [y, m] = month.split('-');
    const txns = await Transaction.find({ user: req.user._id, date: { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) } }).sort({ date: -1 });

    const rows = txns.map(t => ({
      Date:        new Date(t.date).toLocaleDateString('en-IN'),
      Type:        t.type,
      Category:    t.category,
      Description: t.desc,
      Amount:      t.amount,
    }));

    const csv = [
      'Date,Type,Category,Description,Amount',
      ...rows.map(r => Object.values(r).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=transactions-${month}.csv`);
    res.send(csv);
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
