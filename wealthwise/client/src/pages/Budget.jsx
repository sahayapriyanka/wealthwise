import { useState } from 'react';
import Layout from '../components/Layout';
import useBudgets from '../hooks/useBudgets';
import { catInfo, EXPENSE_CATS } from '../utils/categories';
import { fmt, currentMonth } from '../utils/formatters';

const C = { card:'#111d35', border:'#1a2d50', green:'#10b981', red:'#ef4444', amber:'#f59e0b', accent:'#3b82f6', text:'#e2eeff', muted:'#4d6a9a', dim:'#162040', surface:'#0d1526' };
const Card = ({ children, style={} }) => <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:'14px', padding:'1.25rem', ...style }}>{children}</div>;

export default function Budget() {
  const [month, setMonth] = useState(currentMonth());
  const { budgets, set }  = useBudgets(month);
  const [vals, setVals]   = useState({});
  const inS = { background:C.surface, border:`1px solid ${C.border}`, borderRadius:'8px', padding:'8px 12px', color:C.text, fontSize:'13px', outline:'none', fontFamily:"'IBM Plex Mono',monospace", width:'140px' };

  const getBudgetFor = (cat) => budgets.find(b=>b.category===cat);

  return (
    <Layout month={month} setMonth={setMonth} months={[]}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
        <h2 style={{ margin:0, fontSize:'1.2rem', fontWeight:700 }}>Budget Manager 🎯</h2>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'1.25rem' }}>
        {budgets.filter(b=>b.spent>0).sort((a,b)=>b.pct-a.pct).map(b=>{
          const color = b.pct>=100?C.red:b.pct>=80?C.amber:C.green;
          const cat   = catInfo(b.category);
          return (
            <Card key={b.category} style={{ border:`1px solid ${b.pct>=100?C.red+'44':b.pct>=80?C.amber+'44':C.border}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                  <span style={{ fontSize:'20px' }}>{cat.icon}</span>
                  <span style={{ fontWeight:700, fontSize:'14px' }}>{b.category}</span>
                </div>
                <span style={{ fontSize:'11px', fontWeight:800, color, background:color+'22', border:`1px solid ${color}44`, borderRadius:'6px', padding:'2px 8px' }}>
                  {b.pct>=100?'🚨 OVER':b.pct>=80?'⚠️ HIGH':'✅ OK'}
                </span>
              </div>
              <div style={{ background:C.dim, borderRadius:'6px', height:'8px', marginBottom:'8px' }}>
                <div style={{ width:`${Math.min(b.pct,100)}%`, height:'100%', background:color, borderRadius:'6px', transition:'width 0.6s' }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px' }}>
                <span style={{ color:C.muted }}>Spent: <strong style={{ color, fontFamily:"'IBM Plex Mono',monospace" }}>{fmt(b.spent)}</strong></span>
                <span style={{ color:C.muted }}>Budget: <strong style={{ color:C.text, fontFamily:"'IBM Plex Mono',monospace" }}>{fmt(b.amount)}</strong></span>
              </div>
              <div style={{ fontSize:'11px', color:C.muted, marginTop:'4px' }}>
                {b.pct<100 ? `₹${(b.amount-b.spent).toLocaleString('en-IN')} remaining` : `₹${(b.spent-b.amount).toLocaleString('en-IN')} over budget`}
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <div style={{ fontSize:'10px', fontWeight:800, color:C.muted, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'16px' }}>Set Monthly Budgets</div>
        <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
          {EXPENSE_CATS.map(cat=>{
            const b = getBudgetFor(cat.name);
            const val = vals[cat.name] ?? (b?.amount || '');
            return (
              <div key={cat.name} style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                <span style={{ fontSize:'18px', width:'24px' }}>{cat.icon}</span>
                <span style={{ fontSize:'13px', fontWeight:600, width:'100px' }}>{cat.name}</span>
                <input type="number" style={inS} value={val} placeholder="e.g. 10000"
                  onChange={e=>setVals(v=>({...v,[cat.name]:e.target.value}))} />
                <span style={{ fontSize:'12px', color:C.muted }}>/ month</span>
                <button onClick={()=>{ set(cat.name, parseFloat(vals[cat.name]||0)); }}
                  style={{ background:C.accent+'22', color:C.accent, border:`1px solid ${C.accent}44`, borderRadius:'8px', padding:'6px 14px', fontSize:'12px', fontWeight:700, cursor:'pointer' }}>
                  {b ? 'Update' : 'Set'}
                </button>
                {b && <span style={{ fontSize:'11px', color:C.green }}>✓ {fmt(b.amount)}</span>}
              </div>
            );
          })}
        </div>
      </Card>
    </Layout>
  );
}
