import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Layout from '../components/Layout';
import AddTransactionModal from '../components/AddTransactionModal';
import useTransactions from '../hooks/useTransactions';
import useBudgets from '../hooks/useBudgets';
import { fmt, currentMonth, fmtShortDate } from '../utils/formatters';
import { catInfo } from '../utils/categories';
import api from '../api/axios';

const C = { card:'#111d35', border:'#1a2d50', accent:'#3b82f6', green:'#10b981', red:'#ef4444', amber:'#f59e0b', text:'#e2eeff', muted:'#4d6a9a', dim:'#162040' };

const Card = ({ children, style={} }) => <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '14px', padding: '1.25rem', ...style }}>{children}</div>;
const ST   = ({ children, color = C.muted }) => <div style={{ fontSize: '10px', fontWeight: 800, color, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '12px' }}>{children}</div>;

export default function Dashboard() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(currentMonth());
  const [showAdd, setShowAdd] = useState(false);
  const { transactions, summary, add, remove, refresh } = useTransactions(month);
  const { budgets } = useBudgets(month);

  const months = [...new Set(transactions.map(t => t.date.slice(0, 7)))].sort().reverse();
  if (!months.includes(month)) months.unshift(month);

  const income  = summary?.income  || 0;
  const expense = summary?.expense || 0;
  const savings = income - expense;
  const savingsRate = income ? ((savings / income) * 100).toFixed(0) : 0;

  const pieData = (summary?.categoryBreakdown || []).map(c => ({ name: c._id, value: c.total, color: catInfo(c._id).color }));

  const barData = (summary?.monthlyTrend || []).reduce((acc, d) => {
    const key = `${d._id.year}-${String(d._id.month).padStart(2,'0')}`;
    const existing = acc.find(a => a.month === key);
    if (existing) existing[d._id.type] = d.total;
    else acc.push({ month: key.slice(5), [d._id.type]: d.total });
    return acc;
  }, []).slice(-6);

  const warnings = budgets.filter(b => b.pct >= 80).sort((a, b) => b.pct - a.pct);

  const handleExport = () => window.open(`/api/reports/pdf?month=${month}`, '_blank');

  return (
    <Layout month={month} setMonth={setMonth} months={months} onAdd={() => setShowAdd(true)} onExport={handleExport}>
      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '1.25rem' }}>
        {[
          { label:'Total Income',  value:fmt(income),   color:C.green,  icon:'📥', sub:`${transactions.filter(t=>t.type==='income').length} entries` },
          { label:'Total Expense', value:fmt(expense),  color:C.red,    icon:'📤', sub:`${transactions.filter(t=>t.type==='expense').length} entries` },
          { label:'Net Savings',   value:fmt(Math.abs(savings)), color:savings>=0?C.green:C.red, icon:savings>=0?'💰':'⚠️', sub:savings>=0?'Positive month!':'Overspent' },
          { label:'Savings Rate',  value:`${savingsRate}%`, color:savingsRate>20?C.green:savingsRate>0?C.amber:C.red, icon:'📊', sub:'Of income saved' },
        ].map(({ label, value, color, icon, sub }) => (
          <Card key={label}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
              <span style={{ fontSize:'20px' }}>{icon}</span>
              <div style={{ fontSize:'10px', color:C.muted, fontWeight:700, textAlign:'right', letterSpacing:'0.08em' }}>{label}</div>
            </div>
            <div style={{ fontSize:'20px', fontWeight:700, color, fontFamily:"'IBM Plex Mono',monospace" }}>{value}</div>
            <div style={{ fontSize:'11px', color:C.muted, marginTop:'4px' }}>{sub}</div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1.6fr', gap:'12px', marginBottom:'1.25rem' }}>
        <Card>
          <ST>Expense Breakdown</ST>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={2}>
                    {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={v => fmt(v)} contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '8px', color: C.text, fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', flexDirection:'column', gap:'5px' }}>
                {pieData.slice(0,5).map(d => (
                  <div key={d.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'12px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                      <div style={{ width:'8px', height:'8px', borderRadius:'2px', background:d.color }} />
                      <span style={{ color:C.muted }}>{d.name}</span>
                    </div>
                    <span style={{ color:C.text, fontFamily:"'IBM Plex Mono',monospace", fontWeight:600 }}>
                      {expense ? (d.value/expense*100).toFixed(0) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : <div style={{ color:C.muted, textAlign:'center', padding:'2rem', fontSize:'13px' }}>No expenses yet</div>}
        </Card>

        <Card>
          <ST>6-Month Income vs Expense</ST>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '8px', color: C.text, fontSize: '12px' }} />
              <Bar dataKey="income"  fill={C.green} radius={[3,3,0,0]} />
              <Bar dataKey="expense" fill={C.red}   radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', gap:'16px', marginTop:'4px' }}>
            {[['Income',C.green],['Expense',C.red]].map(([l,c])=>(
              <div key={l} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:C.muted }}>
                <div style={{ width:'10px', height:'10px', borderRadius:'2px', background:c }} />{l}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Budget Warnings */}
      {warnings.length > 0 && (
        <Card style={{ marginBottom:'1.25rem', border:`1px solid ${C.amber}44`, background:`${C.amber}06` }}>
          <ST color={C.amber}>⚠ Budget Warnings</ST>
          <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
            {warnings.map(b => {
              const color = b.pct >= 100 ? C.red : C.amber;
              return (
                <div key={b.category} style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                  <div style={{ width:'90px', fontSize:'12px', fontWeight:600 }}>{b.category}</div>
                  <div style={{ flex:1, background:C.dim, borderRadius:'4px', height:'6px' }}>
                    <div style={{ width:`${Math.min(b.pct,100)}%`, height:'100%', background:color, borderRadius:'4px' }} />
                  </div>
                  <div style={{ fontSize:'12px', color, fontFamily:"'IBM Plex Mono',monospace", width:'40px', textAlign:'right' }}>{b.pct}%</div>
                  <div style={{ fontSize:'11px', color:C.muted, width:'120px', textAlign:'right' }}>{fmt(b.spent)} / {fmt(b.amount)}</div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
          <ST>Recent Transactions</ST>
          <button onClick={()=>navigate('/transactions')} style={{ background:'transparent', color:C.accent, border:'none', fontSize:'12px', fontWeight:600, cursor:'pointer' }}>View all →</button>
        </div>
        {transactions.slice(0,6).map((t,i) => {
          const cat = catInfo(t.category);
          return (
            <div key={t._id} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'8px 0', borderBottom: i<5?`1px solid ${C.dim}`:'' }}>
              <div style={{ width:'34px', height:'34px', background:cat.color+'22', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', flexShrink:0 }}>{cat.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:'13px', fontWeight:600 }}>{t.desc}</div>
                <div style={{ fontSize:'11px', color:C.muted }}>{t.category} · {fmtShortDate(t.date)}</div>
              </div>
              <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontWeight:700, color:t.type==='income'?C.green:C.red, fontSize:'14px' }}>
                {t.type==='income'?'+':'−'}{fmt(t.amount)}
              </div>
            </div>
          );
        })}
        {transactions.length === 0 && <div style={{ color:C.muted, textAlign:'center', padding:'2rem', fontSize:'13px' }}>No transactions yet. Add one!</div>}
      </Card>

      {showAdd && <AddTransactionModal onClose={()=>setShowAdd(false)} onAdd={async(data)=>{ await add(data); }} />}
    </Layout>
  );
}
