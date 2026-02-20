const Transaction = require('../models/Transaction');

// GET /api/transactions?month=2025-02&type=expense&category=Food
exports.getTransactions = async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.month) {
      const [y, m] = req.query.month.split('-');
      filter.date = {
        $gte: new Date(y, m - 1, 1),
        $lt:  new Date(y, m, 1),
      };
    }
    if (req.query.type)     filter.type = req.query.type;
    if (req.query.category) filter.category = req.query.category;

    const txns = await Transaction.find(filter).sort({ date: -1 });
    res.json({ success: true, count: txns.length, data: txns });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

// POST /api/transactions
exports.addTransaction = async (req, res) => {
  try {
    const txn = await Transaction.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: txn });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

// PUT /api/transactions/:id
exports.updateTransaction = async (req, res) => {
  try {
    const txn = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!txn) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: txn });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

// DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    const txn = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!txn) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

// GET /api/transactions/summary?month=2025-02
exports.getSummary = async (req, res) => {
  try {
    const { month } = req.query;
    const [y, m] = (month || new Date().toISOString().slice(0, 7)).split('-');
    const start = new Date(y, m - 1, 1);
    const end   = new Date(y, m, 1);

    const [totals] = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lt: end } } },
      { $group: {
        _id: null,
        income:  { $sum: { $cond: [{ $eq: ['$type','income'] },  '$amount', 0] } },
        expense: { $sum: { $cond: [{ $eq: ['$type','expense'] }, '$amount', 0] } },
      }},
    ]);

    const categoryBreakdown = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    const monthlyTrend = await Transaction.aggregate([
      { $match: { user: req.user._id } },
      { $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const income  = totals?.income  || 0;
    const expense = totals?.expense || 0;

    res.json({
      success: true,
      data: {
        income, expense,
        savings:     income - expense,
        savingsRate: income ? ((income - expense) / income * 100).toFixed(1) : 0,
        categoryBreakdown,
        monthlyTrend,
      }
    });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
