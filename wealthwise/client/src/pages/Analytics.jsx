import { useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Layout from '../components/Layout';
import useTransactions from '../hooks/useTransactions';
import { fmt, currentMonth } from '../utils/formatters';
import { catInfo } from '../utils/categories';

const C = { card:'#111d35', border:'#1a2d50', green:'#10b981', red:'#ef4444', accent:'#3b82f6', text:'#e2eeff', muted:'#4d6a9a', dim:'#162040' };
const Card = ({ children, style={} }) => <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:'14px', padding:'1.25rem', ...style }}>{children}</div>;
const ST   = ({ children, color=C.muted }) => <div style={{ fontSize:'10px', fontWeight:800, color, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'12px' }}>{children}</div>;

const ttStyle = { background:C.card, border:`1px solid ${C.border}`, borderRadius:'8px', color:C.text, fontSize:'12px' };

export default function Analytics() {
  const [month, setMonth] = useState(currentMonth());
  const { transactions, summary } = useTransactions(month);

  const months = [...new Set(transactions.map(t=>t.date.slice(0,7)))].sort().reverse();
  if (!months.includes(month)) months.unshift(month);

  const pieData = (summary?.categoryBreakdown||[]).map(c=>({ name:c._id, value:c.total, color:catInfo(c._id).color }));
  const expense = summary?.expense || 0;
  const income  = summary?.income  || 0;

  const barData = (summary?.monthlyTrend||[]).reduce((acc,d)=>{
    const key = `${d._id.year}-${String(d._id.month).padStart(2,'0')}`;
    const ex = acc.find(a=>a.key===key);
    if (ex) ex[d._id.type]=d.total;
    else acc.push({ key, month:key.slice(5), [d._id.type]:d.total });
    return acc;
  },[]).slice(-6);

  return (
    <Layout month={month} setMonth={setMonth} months={months}>
      <h2 style={{ margin:'0 0 1.25rem', fontSize:'1.2rem', fontWeight:700 }}>Analytics 📈</h2>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:'12px', marginBottom:'1.25rem' }}>
        <Card>
          <ST>Expense by Category</ST>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={2}>
                {pieData.map((d,i)=><Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={v=>fmt(v)} contentStyle={ttStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginTop:'8px' }}>
            {pieData.map(d=>(
              <div key={d.name} style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <div style={{ width:'8px', height:'8px', borderRadius:'2px', background:d.color, flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'3px' }}>
                    <span style={{ fontSize:'12px', fontWeight:600 }}>{d.name}</span>
                    <span style={{ fontSize:'12px', color:C.muted, fontFamily:"'IBM Plex Mono',monospace" }}>{fmt(d.value)}</span>
                  </div>
                  <div style={{ background:C.dim, borderRadius:'3px', height:'4px' }}>
                    <div style={{ width:`${expense?(d.value/expense*100):0}%`, height:'100%', background:d.color, borderRadius:'3px' }} />
                  </div>
                </div>
                <span style={{ fontSize:'11px', color:C.muted, width:'35px', textAlign:'right' }}>{expense?(d.value/expense*100).toFixed(0):0}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <ST>Monthly Trend (6 months)</ST>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top:5, right:5, bottom:5, left:0 }}>
              <XAxis dataKey="month" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v=>fmt(v)} contentStyle={ttStyle} />
              <Legend wrapperStyle={{ fontSize:'11px', color:C.muted }} />
              <Bar dataKey="income"  name="Income"  fill={C.green} radius={[3,3,0,0]} />
              <Bar dataKey="expense" name="Expense" fill={C.red}   radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>

          {/* Table */}
          <div style={{ marginTop:'12px' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'4px', fontSize:'11px', color:C.muted, fontWeight:700, padding:'4px 0', borderBottom:`1px solid ${C.dim}` }}>
              <span>Month</span><span style={{textAlign:'right'}}>Income</span><span style={{textAlign:'right'}}>Expense</span><span style={{textAlign:'right'}}>Saved</span>
            </div>
            {barData.map(d=>{
              const saved = (d.income||0)-(d.expense||0);
              return (
                <div key={d.key} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'4px', fontSize:'11px', padding:'5px 0', borderBottom:`1px solid ${C.dim}` }}>
                  <span style={{ color:C.muted }}>{d.month}</span>
                  <span style={{ textAlign:'right', color:C.green, fontFamily:"'IBM Plex Mono',monospace" }}>+{fmt(d.income||0)}</span>
                  <span style={{ textAlign:'right', color:C.red,   fontFamily:"'IBM Plex Mono',monospace" }}>-{fmt(d.expense||0)}</span>
                  <span style={{ textAlign:'right', color:saved>=0?C.green:C.red, fontFamily:"'IBM Plex Mono',monospace" }}>{saved>=0?'+':''}{fmt(saved)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card>
        <ST>Top Spending Categories</ST>
        {pieData.slice(0,5).map((c,i)=>(
          <div key={c.name} style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'12px' }}>
            <div style={{ width:'24px', height:'24px', background:c.color+'22', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', fontWeight:800, color:c.color }}>{i+1}</div>
            <span style={{ fontSize:'18px' }}>{catInfo(c.name).icon}</span>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                <span style={{ fontSize:'13px', fontWeight:600 }}>{c.name}</span>
                <span style={{ fontSize:'13px', fontFamily:"'IBM Plex Mono',monospace", color:C.red }}>-{fmt(c.value)}</span>
              </div>
              <div style={{ background:C.dim, borderRadius:'4px', height:'6px' }}>
                <div style={{ width:`${expense?(c.value/expense*100):0}%`, height:'100%', background:c.color, borderRadius:'4px' }} />
              </div>
            </div>
            <span style={{ fontSize:'11px', color:C.muted, width:'35px', textAlign:'right' }}>{expense?(c.value/expense*100).toFixed(0):0}%</span>
          </div>
        ))}
        {pieData.length===0 && <div style={{ color:C.muted, textAlign:'center', padding:'2rem' }}>No expense data for this month</div>}
      </Card>
    </Layout>
  );
}
