import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const C = { bg:'#070b14', surface:'#0d1526', border:'#1a2d50', accent:'#3b82f6', muted:'#4d6a9a', text:'#e2eeff' };

const NAV = [['/', '📊 Dashboard'], ['/transactions', '💳 Transactions'], ['/analytics', '📈 Analytics'], ['/budget', '🎯 Budget']];

export default function Layout({ children, month, setMonth, months = [], onAdd, onExport }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const inS = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 10px', color: C.text, fontSize: '12px', outline: 'none', fontFamily: 'inherit' };

  return (
    <div style={{ minHeight: '100vh', background: C.bg }}>
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '0 1.5rem', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', background: `linear-gradient(135deg,${C.accent},#8b5cf6)`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>₹</div>
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, fontSize: '14px', color: C.accent, letterSpacing: '0.05em' }}>WEALTHWISE</div>
            <div style={{ fontSize: '10px', color: C.muted, letterSpacing: '0.1em' }}>PERSONAL FINANCE</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {months.length > 0 && (
            <select style={inS} value={month} onChange={e => setMonth(e.target.value)}>
              {months.map(m => <option key={m} value={m}>{new Date(m + '-01').toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</option>)}
            </select>
          )}
          <span style={{ fontSize: '12px', color: C.muted }}>{user?.name}</span>
          {onAdd && <button onClick={onAdd} style={{ background: C.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 14px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>+ Add</button>}
          {onExport && <button onClick={onExport} style={{ background: 'transparent', color: '#10b981', border: '1px solid #10b98155', borderRadius: '8px', padding: '6px 14px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>⬇ PDF</button>}
          <button onClick={() => { logout(); navigate('/login'); }} style={{ background: 'transparent', color: C.muted, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '6px 10px', fontSize: '12px', cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '0 1.5rem', display: 'flex', gap: '2px' }}>
        {NAV.map(([path, label]) => (
          <button key={path} onClick={() => navigate(path)} style={{ background: 'transparent', color: pathname === path ? C.accent : C.muted, border: 'none', borderBottom: pathname === path ? `2px solid ${C.accent}` : '2px solid transparent', padding: '12px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>{label}</button>
        ))}
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem 1rem' }}>{children}</div>
    </div>
  );
}
