const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
require('dotenv').config();

const authRoutes        = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const budgetRoutes      = require('./routes/budgets');
const reportRoutes      = require('./routes/reports');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth',         authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets',      budgetRoutes);
app.use('/api/reports',      reportRoutes);

app.get('/api/health', (_, res) =>
  res.json({ status: 'OK', app: 'WealthWise Finance Tracker 💰' })
);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('💰 MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 WealthWise running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => { console.error('❌', err.message); process.exit(1); });
