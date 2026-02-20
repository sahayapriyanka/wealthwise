import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const C = { bg:'#070b14', card:'#111d35', border:'#1a2d50', accent:'#3b82f6', text:'#e2eeff', muted:'#4d6a9a', surface:'#0d1526' };
const inS = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '10px 14px', color: C.text, fontSize: '13px', outline: 'none', width: '100%', fontFamily: 'inherit' };
const lS  = { display: 'block', fontSize: '11px', color: C.muted, fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' };

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode]   = useState('login');
  const [form, setForm]   = useState({ name: '', email: '', password: '' });
  const [err, setErr]     = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setErr(''); setLoading(true);
    try {
      mode === 'login' ? await login(form.email, form.password) : await register(form.name, form.email, form.password);
      navigate('/');
    } catch (e) { setErr(e.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  const F = k => ({ value: form[k], onChange: e => setForm(f => ({ ...f, [k]: e.target.value })) });

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', fontFamily: "'IBM Plex Sans', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '52px', height: '52px', background: `linear-gradient(135deg,${C.accent},#8b5cf6)`, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 1rem' }}>₹</div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '1.4rem', fontWeight: 600, color: C.accent, letterSpacing: '0.05em' }}>WEALTHWISE</div>
          <p style={{ color: C.muted, fontSize: '13px', marginTop: '4px' }}>Your personal finance command center</p>
        </div>

        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '2rem' }}>
          <div style={{ display: 'flex', background: C.surface, borderRadius: '10px', padding: '4px', marginBottom: '1.5rem' }}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex: 1, background: mode === m ? C.border : 'transparent', color: mode === m ? C.text : C.muted, border: 'none', borderRadius: '8px', padding: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize' }}>{m}</button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {mode === 'register' && <div><label style={lS}>Full Name</label><input style={inS} {...F('name')} placeholder="Your name" /></div>}
            <div><label style={lS}>Email</label><input type="email" style={inS} {...F('email')} placeholder="you@email.com" /></div>
            <div><label style={lS}>Password</label><input type="password" style={inS} {...F('password')} placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handle()} /></div>
            {err && <p style={{ color: '#ef4444', fontSize: '12px', margin: 0 }}>{err}</p>}
            <button onClick={handle} disabled={loading} style={{ background: `linear-gradient(135deg,${C.accent},#8b5cf6)`, color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
