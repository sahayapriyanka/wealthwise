// Transactions.jsx
import { useState } from 'react';
import Layout from '../components/Layout';
import AddTransactionModal from '../components/AddTransactionModal';
import useTransactions from '../hooks/useTransactions';
import { fmt, currentMonth, fmtShortDate } from '../utils/formatters';
import { catInfo, CATEGORIES } from '../utils/categories';

const C = { card:'#111d35', border:'#1a2d50', accent:'#3b82f6', green:'#10b981', red:'#ef4444', text:'#e2eeff', muted:'#4d6a9a', dim:'#162040', surface:'#0d1526' };
const Card = ({ children, style={} }) => <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:'14px', padding:'1.25rem', ...style }}>{children}</div>;

export default function Transactions() {
  const [month, setMonth]     = useState(currentMonth());
  const [showAdd, setShowAdd] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat]   = useState('All');
  const { transactions, add, remove } = useTransactions(month);

  const months = [...new Set(transactions.map(t => t.date.slice(0,7)))].sort().reverse();
  if (!months.includes(month)) months.unshift(month);

  const filtered = transactions.filter(t =>
    (filterType==='all' || t.type===filterType) &&
    (filterCat==='All' || t.category===filterCat)
  );

  const inS = { background:C.surface, border:`1px solid ${C.border}`, borderRadius:'8px', padding:'6px 12px', color:C.text, fontSize:'12px', outline:'none', fontFamily:'inherit' };

  return (
    <Layout month={month} setMonth={setMonth} months={months} onAdd={()=>setShowAdd(true)}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:'10px' }}>
        <h2 style={{ margin:0, fontSize:'1.2rem', fontWeight:700 }}>Transactions ({filtered.length})</h2>
        <div style={{ display:'flex', gap:'8px' }}>
          <select style={inS} value={filterType} onChange={e=>setFilterType(e.target.value)}>
            <option value="all">All Types</option><option value="income">Income</option><option value="expense">Expense</option>
          </select>
          <select style={inS} value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c=><option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
          </select>
        </div>
      </div>

      <Card>
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'3rem', color:C.muted }}>No transactions found.</div>
        ) : filtered.sort((a,b)=>new Date(b.date)-new Date(a.date)).map((t,i) => {
          const cat = catInfo(t.category);
          return (
            <div key={t._id} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'10px 0', borderBottom:i<filtered.length-1?`1px solid ${C.dim}`:'' }}>
              <div style={{ width:'38px', height:'38px', background:cat.color+'22', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>{cat.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:'14px', fontWeight:600 }}>{t.desc}</div>
                <div style={{ fontSize:'11px', color:C.muted }}>{t.category} · {fmtShortDate(t.date)}</div>
              </div>
              <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontWeight:700, color:t.type==='income'?C.green:C.red, fontSize:'15px' }}>
                {t.type==='income'?'+':'−'}{fmt(t.amount)}
              </div>
              <button onClick={()=>remove(t._id)} style={{ background:'transparent', border:'none', color:C.muted, cursor:'pointer', fontSize:'16px' }}>🗑</button>
            </div>
          );
        })}
      </Card>
      {showAdd && <AddTransactionModal onClose={()=>setShowAdd(false)} onAdd={add} />}
    </Layout>
  );
}
