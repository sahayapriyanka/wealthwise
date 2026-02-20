const PDFDocument = require('pdfkit');

/**
 * Generate a monthly finance report PDF
 * @param {Object} data - { user, month, summary, transactions, budgets }
 * @param {Object} res  - Express response (piped directly)
 */
const generateFinancePDF = (data, res) => {
  const { user, month, summary, transactions, budgets } = data;
  const monthLabel = new Date(month + '-01').toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=finance-report-${month}.pdf`);
  doc.pipe(res);

  // ── Header ────────────────────────────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, 80).fill('#0d1526');
  doc.fillColor('#3b82f6').fontSize(22).font('Helvetica-Bold').text('WEALTHWISE', 50, 25);
  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica').text('Personal Finance Report', 50, 52);
  doc.fillColor('#ffffff').fontSize(12).text(monthLabel, { align: 'right' });

  doc.moveDown(3);

  // ── Summary boxes ─────────────────────────────────────────────────────────
  const drawBox = (x, y, w, h, label, value, color) => {
    doc.rect(x, y, w, h).strokeColor(color).stroke();
    doc.fillColor('#94a3b8').fontSize(9).font('Helvetica').text(label, x + 10, y + 10, { width: w - 20 });
    doc.fillColor(color).fontSize(16).font('Helvetica-Bold').text(value, x + 10, y + 26, { width: w - 20 });
  };

  const fmt = (n) => `₹${n.toLocaleString('en-IN')}`;
  const savings = summary.income - summary.expense;

  const boxY = 120;
  drawBox(50,  boxY, 115, 55, 'Total Income',  fmt(summary.income),  '#10b981');
  drawBox(175, boxY, 115, 55, 'Total Expense', fmt(summary.expense), '#ef4444');
  drawBox(300, boxY, 115, 55, 'Net Savings',   fmt(savings),         savings >= 0 ? '#10b981' : '#ef4444');
  drawBox(425, boxY, 115, 55, 'Savings Rate',  `${summary.savingsRate}%`, '#3b82f6');

  // ── Category Breakdown ────────────────────────────────────────────────────
  doc.moveDown(5);
  doc.fillColor('#1e293b').fontSize(13).font('Helvetica-Bold').text('Expense by Category', 50, 200);
  doc.moveTo(50, 216).lineTo(545, 216).strokeColor('#e2e8f0').stroke();

  let y = 224;
  summary.categoryBreakdown.forEach(c => {
    const barW = summary.expense ? (c.total / summary.expense) * 250 : 0;
    doc.fillColor('#334155').fontSize(10).font('Helvetica').text(c._id, 50, y, { width: 120 });
    doc.rect(180, y + 1, Math.max(barW, 2), 10).fill('#3b82f6');
    doc.fillColor('#64748b').fontSize(10).text(fmt(c.total), 440, y, { width: 100, align: 'right' });
    y += 20;
  });

  // ── Budget Status ─────────────────────────────────────────────────────────
  y += 20;
  doc.fillColor('#1e293b').fontSize(13).font('Helvetica-Bold').text('Budget Status', 50, y);
  y += 20;
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#e2e8f0').stroke();
  y += 8;

  budgets.forEach(b => {
    const color = b.pct >= 100 ? '#ef4444' : b.pct >= 80 ? '#f59e0b' : '#10b981';
    const status = b.pct >= 100 ? 'OVER BUDGET' : b.pct >= 80 ? 'HIGH' : 'OK';
    doc.fillColor('#334155').fontSize(10).font('Helvetica').text(b.category, 50, y, { width: 120 });
    doc.fillColor(color).fontSize(10).text(status, 170, y, { width: 80 });
    doc.fillColor('#64748b').text(`${fmt(b.spent)} / ${fmt(b.amount)} (${b.pct}%)`, 260, y);
    y += 18;
  });

  // ── Transactions Table ────────────────────────────────────────────────────
  if (y + 100 > doc.page.height - 50) doc.addPage();
  else y += 24;

  doc.fillColor('#1e293b').fontSize(13).font('Helvetica-Bold').text('Transactions', 50, y);
  y += 18;

  // Table header
  doc.rect(50, y, 495, 18).fill('#f1f5f9');
  doc.fillColor('#475569').fontSize(9).font('Helvetica-Bold');
  doc.text('Date', 55, y + 4).text('Type', 120, y + 4).text('Category', 170, y + 4).text('Description', 260, y + 4).text('Amount', 460, y + 4, { width: 80, align: 'right' });
  y += 20;

  transactions.slice(0, 30).forEach((t, i) => {
    if (y > doc.page.height - 60) { doc.addPage(); y = 50; }
    if (i % 2 === 0) doc.rect(50, y - 2, 495, 16).fill('#f8fafc');
    const dateStr = new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const amtColor = t.type === 'income' ? '#10b981' : '#ef4444';
    doc.fillColor('#334155').fontSize(9).font('Helvetica');
    doc.text(dateStr, 55, y).text(t.type, 120, y).text(t.category, 170, y).text(t.desc.slice(0, 28), 260, y);
    doc.fillColor(amtColor).text(`${t.type === 'income' ? '+' : '-'}${fmt(t.amount)}`, 460, y, { width: 80, align: 'right' });
    y += 16;
  });

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.rect(0, doc.page.height - 40, doc.page.width, 40).fill('#0d1526');
  doc.fillColor('#94a3b8').fontSize(9).text(
    `WealthWise Finance Report · Generated for ${user.name} · ${new Date().toLocaleDateString('en-IN')}`,
    50, doc.page.height - 25, { align: 'center' }
  );

  doc.end();
};

module.exports = { generateFinancePDF };
