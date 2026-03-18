import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [focused, setFocused] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const fStyle = (k) => ({ padding: '12px 14px', borderRadius: 10, fontSize: 14, color: '#F0EFF8', background: '#1C1C28', border: `1.5px solid ${focused[k] ? '#5B4FE8' : 'rgba(255,255,255,0.1)'}`, outline: 'none', fontFamily: 'inherit', width: '100%', transition: 'border-color 0.15s, box-shadow 0.15s', boxShadow: focused[k] ? '0 0 0 3px rgba(91,79,232,0.18)' : 'none' });

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(form.email, form.password); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Invalid email or password'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", background: '#09090F' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap'); @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} } *{box-sizing:border-box;margin:0;padding:0}`}</style>

      {/* Left panel */}
      <div style={{ flex: 1, display: 'none', flexDirection: 'column', justifyContent: 'center', padding: '60px 64px', background: 'linear-gradient(160deg, #0D0D20 0%, #1a1040 100%)', borderRight: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' }} className="auth-left">
        {/* Orbs */}
        <div style={{ position: 'absolute', top: '20%', left: '20%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,79,232,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '25%', right: '10%', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,168,125,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 14px rgba(91,79,232,0.5)' }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: '#fff' }}>HabitFlow</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 48, color: '#fff', lineHeight: 1.05, letterSpacing: '-0.025em', marginBottom: 20 }}>
            Welcome back.<br /><span style={{ background: 'linear-gradient(135deg, #7C6EFF, #C4BEFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Your streak</span><br />misses you.
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, marginBottom: 40 }}>
            Your habits, your progress, your leaderboard — all waiting. Every day you don't track is a day you can't get back.
          </p>
          {[['🔥', 'Streak multipliers', '1.5× XP at 7 days, 2× at 30, 3× at 100'], ['⚡', 'XP & Leveling', 'Every habit earns XP toward your next level'], ['🏆', 'Live leaderboard', 'See how you stack up against friends']].map(([i, t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
              <span style={{ fontSize: 20, marginTop: 1 }}>{i}</span>
              <div><div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 2 }}>{t}</div><div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{d}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 420, animation: 'fadeUp 0.5s ease both' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, textDecoration: 'none' }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, color: '#fff' }}>HabitFlow</span>
          </Link>

          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 34, color: '#fff', letterSpacing: '-0.02em', marginBottom: 8 }}>Sign in</h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)' }}>
              No account? <Link to="/signup" style={{ color: '#9B8EFF', fontWeight: 700, textDecoration: 'none' }}>Sign up free →</Link>
            </p>
          </div>

          {error && <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(232,79,61,0.15)', border: '1px solid rgba(232,79,61,0.3)', color: '#FF8070', fontSize: 14, fontWeight: 500, marginBottom: 20 }}>⚠ {error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Email</label>
              <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" onFocus={() => setFocused(f => ({ ...f, email: true }))} onBlur={() => setFocused(f => ({ ...f, email: false }))} style={fStyle('email')} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" onFocus={() => setFocused(f => ({ ...f, pw: true }))} onBlur={() => setFocused(f => ({ ...f, pw: false }))} style={{ ...fStyle('pw'), paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 16 }}>{showPw ? '🙈' : '👁'}</button>
              </div>
            </div>
            <button type="submit" disabled={loading} style={{ marginTop: 8, padding: '13px', borderRadius: 10, fontSize: 15, fontWeight: 700, background: loading ? 'rgba(91,79,232,0.4)' : 'linear-gradient(135deg, #5B4FE8, #7C6EFF)', color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: loading ? 'none' : '0 6px 24px rgba(91,79,232,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading ? '✦ Signing in...' : 'Sign In →'}
            </button>
          </form>
        </div>
      </div>

      <style>{`.auth-left { display: flex !important; } @media (max-width: 768px) { .auth-left { display: none !important; } }`}</style>
    </div>
  );
}
