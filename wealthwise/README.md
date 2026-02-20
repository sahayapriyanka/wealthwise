# 💰 WealthWise — Personal Finance & Expense Tracker

A production-grade personal finance dashboard with real-time analytics, budget warnings, pie & bar charts, and PDF export. Built to impress in technical interviews and portfolios.

## 🚀 Tech Stack

| Layer     | Tech                                      |
|-----------|-------------------------------------------|
| Frontend  | React 18 + Vite + React Router + Recharts |
| Backend   | Node.js + Express                         |
| Database  | MongoDB + Mongoose                        |
| Auth      | JWT + bcryptjs                            |
| PDF       | PDFKit (server-side PDF generation)       |
| Charts    | Recharts (client-side)                    |

---

## 📁 Project Structure

```
wealthwise/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── api/axios.js
│   │   ├── context/AuthContext.jsx
│   │   ├── hooks/
│   │   │   ├── useTransactions.js
│   │   │   └── useBudgets.js
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   └── categories.js
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── PieChart.jsx
│   │   │   ├── BarChart.jsx
│   │   │   ├── KPICard.jsx
│   │   │   ├── TransactionRow.jsx
│   │   │   ├── BudgetBar.jsx
│   │   │   └── AddTransactionModal.jsx
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Dashboard.jsx
│   │       ├── Transactions.jsx
│   │       ├── Analytics.jsx
│   │       └── Budget.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Budget.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   └── reports.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── reportController.js
│   ├── middleware/auth.js
│   ├── utils/pdfGenerator.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## ⚙️ Setup

```bash
git clone https://github.com/YOUR_USERNAME/wealthwise.git
cd wealthwise

# Backend
cd server && npm install && cp .env.example .env
# Edit .env with your MongoDB URI

# Frontend
cd ../client && npm install

# Run both
cd server && npm run dev   # Terminal 1
cd client && npm run dev   # Terminal 2
```

---

## 🔑 Environment Variables

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/wealthwise
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
```

---

## 📡 API Reference

### Auth
| Method | Route               | Description     |
|--------|---------------------|-----------------|
| POST   | /api/auth/register  | Register        |
| POST   | /api/auth/login     | Login           |
| GET    | /api/auth/me        | Current user    |

### Transactions
| Method | Route                    | Description          |
|--------|--------------------------|----------------------|
| GET    | /api/transactions        | List (filters: month, type, category) |
| POST   | /api/transactions        | Add transaction      |
| PUT    | /api/transactions/:id    | Update               |
| DELETE | /api/transactions/:id    | Delete               |
| GET    | /api/transactions/summary| Monthly summary      |

### Budgets
| Method | Route           | Description        |
|--------|-----------------|--------------------|
| GET    | /api/budgets    | Get all budgets    |
| POST   | /api/budgets    | Set/update budget  |
| DELETE | /api/budgets/:category | Remove budget |

### Reports
| Method | Route                | Description         |
|--------|----------------------|---------------------|
| GET    | /api/reports/pdf     | Download PDF report |
| GET    | /api/reports/csv     | Download CSV export |

---

## ✨ Features

- 🔐 JWT authentication (register / login)
- 💳 Add income & expense transactions with categories
- 📊 Dashboard with KPI cards (income, expense, savings, savings rate)
- 🥧 Interactive pie chart — expense breakdown by category
- 📈 Bar chart — 6-month income vs expense trend
- 🚨 Budget warning system (80%, 90%, 100% alerts)
- 🎯 Budget management per category
- 📄 PDF export with full monthly report
- 📋 CSV export for spreadsheet analysis
- 🔍 Filter by month, type, category

---

## 🌐 Deployment

- Frontend → Vercel
- Backend  → Railway or Render
- Database → MongoDB Atlas

---

## 📄 License

MIT
