import { useState } from 'react';
import { EXPENSE_CATS, INCOME_CATS } from '../utils/categories';

const C = { card:'#111d35', border:'#1a2d50', accent:'#3b82f6', green:'#10b981', red:'#ef4444', text:'#e2eeff', muted:'#4d6a9a', surface:'#0d1526' };
const inS = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '9px 13px', color: C.text, fontSize: '13px', outline: 'none', width: '100%', fontFamily: 'inherit' };
const lS = { display: 'block', fontSize: '11px', color: C.muted, fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' };

export default function AddTransactionModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ type: 'expense', category: 'Food', amount: '', desc: '', date: new Date().toISOString().split('T')[0] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const F = k => ({ value: form[k], onChange: e => setForm(f => ({ ...f, [k]: e.target.value })) });

  const handle = async () => {
    if (!form.amount || !form.desc) { setError('Amount and description are required'); return; }
    setLoading(true);
    try {
      await onAdd({ ...form, amount: parseFloat(form.amount) });
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to add transaction');
    } finally { setLoading(false); }
  };

  const cats = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '440px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)' }}>
        <h3 style={{ margin: '0 0 1.25rem', fontSize: '16px', fontWeight: 700 }}>Add Transaction</h3>

        <div style={{ display: 'flex', background: C.surface, borderRadius: '10px', padding: '4px', marginBottom: '16px' }}>
          {['expense','income'].map(t => (
            <button key={t} onClick={() => setForm(f => ({ ...f, type: t, category: t === 'income' ? 'Salary' : 'Food' }))}
              style={{ flex: 1, background: form.type === t ? (t === 'income' ? C.green : C.red) : 'transparent', color: form.type === t ? '#fff' : C.muted, border: 'none', borderRadius: '8px', padding: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize' }}>
              {t}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div><label style={lS}>Amount (₹)</label><input type="number" style={{ ...inS, fontFamily: "'IBM Plex Mono', monospace", fontSize: '16px' }} {...F('amount')} placeholder="0" /></div>
          <div><label style={lS}>Description</label><input style={inS} {...F('desc')} placeholder="e.g. Monthly rent" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div><label style={lS}>Category</label>
              <select style={inS} {...F('category')}>
                {cats.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div><label style={lS}>Date</label><input type="date" style={inS} {...F('date')} /></div>
          </div>
          {error && <p style={{ color: C.red, fontSize: '12px', margin: 0 }}>{error}</p>}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '1.25rem' }}>
          <button onClick={onClose} style={{ flex: 1, background: 'transparent', color: C.muted, border: `1px solid ${C.border}`, borderRadius: '10px', padding: '12px', fontSize: '14px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handle} disabled={loading} style={{ flex: 2, background: form.type === 'income' ? C.green : C.accent, color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Adding...' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </div>
      </div>
    </div>
  );
}
