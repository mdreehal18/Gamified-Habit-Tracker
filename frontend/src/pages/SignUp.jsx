import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [focused, setFocused] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const fStyle = (k) => ({ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: '#F0EFF8', background: '#1C1C28', border: `1.5px solid ${focused[k] ? '#5B4FE8' : 'rgba(255,255,255,0.1)'}`, outline: 'none', fontFamily: 'inherit', width: '100%', transition: 'all 0.15s', boxShadow: focused[k] ? '0 0 0 3px rgba(91,79,232,0.18)' : 'none' });
  const onF = k => () => setFocused(f => ({ ...f, [k]: true }));
  const onB = k => () => setFocused(f => ({ ...f, [k]: false }));

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try { await register(form); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", background: '#09090F' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap'); @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} } *{box-sizing:border-box;margin:0;padding:0}`}</style>

      {/* Left panel */}
      <div style={{ flex: 1, display: 'none', flexDirection: 'column', justifyContent: 'center', padding: '60px 64px', background: 'linear-gradient(160deg, #0D0D20 0%, #1a1040 100%)', borderRight: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' }} className="auth-left">
        <div style={{ position: 'absolute', top: '15%', right: '10%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,79,232,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', left: '5%', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,168,125,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 14px rgba(91,79,232,0.5)' }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: '#fff' }}>HabitFlow</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 48, color: '#fff', lineHeight: 1.05, letterSpacing: '-0.025em', marginBottom: 20 }}>
            Day 1 starts<br /><span style={{ background: 'linear-gradient(135deg, #7C6EFF, #C4BEFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>right now.</span>
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, marginBottom: 36 }}>Free forever. No credit card. Your first habit in under 60 seconds.</p>
          {[['🔥', '47-day average streak', 'Among users who complete onboarding'], ['⚡', 'XP from day one', 'Every completed habit earns toward your level'], ['🏆', 'Friend leaderboards', 'Compete, challenge, and celebrate together'], ['🎁', 'Prizes you can claim', 'Stars unlock real rewards as you build streaks']].map(([i, t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
              <span style={{ fontSize: 18, marginTop: 1 }}>{i}</span>
              <div><div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 2 }}>{t}</div><div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{d}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 420, animation: 'fadeUp 0.5s ease both' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 36, textDecoration: 'none' }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, color: '#fff' }}>HabitFlow</span>
          </Link>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 34, color: '#fff', letterSpacing: '-0.02em', marginBottom: 8 }}>Create account</h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)' }}>Already have one? <Link to="/signin" style={{ color: '#9B8EFF', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link></p>
          </div>

          {error && <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(232,79,61,0.15)', border: '1px solid rgba(232,79,61,0.3)', color: '#FF8070', fontSize: 14, fontWeight: 500, marginBottom: 20 }}>⚠ {error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>First name</label>
                <input required value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="Arjun" onFocus={onF('fn')} onBlur={onB('fn')} style={fStyle('fn')} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Last name</label>
                <input required value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Shah" onFocus={onF('ln')} onBlur={onB('ln')} style={fStyle('ln')} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Email</label>
              <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" onFocus={onF('em')} onBlur={onB('em')} style={fStyle('em')} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} required minLength={6} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min. 6 characters" onFocus={onF('pw')} onBlur={onB('pw')} style={{ ...fStyle('pw'), paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 16 }}>{showPw ? '🙈' : '👁'}</button>
              </div>
            </div>

            {/* Password strength */}
            {form.password && (
              <div style={{ display: 'flex', gap: 4 }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: form.password.length >= i * 2 ? (form.password.length >= 8 ? '#0EA87D' : '#E6900A') : 'rgba(255,255,255,0.1)', transition: 'background 0.25s' }} />
                ))}
                <span style={{ fontSize: 11, color: form.password.length >= 8 ? '#0EA87D' : '#E6900A', fontWeight: 600, whiteSpace: 'nowrap' }}>{form.password.length >= 8 ? 'Strong' : 'Weak'}</span>
              </div>
            )}

            <button type="submit" disabled={loading} style={{ marginTop: 8, padding: '13px', borderRadius: 10, fontSize: 15, fontWeight: 700, background: loading ? 'rgba(91,79,232,0.4)' : 'linear-gradient(135deg, #5B4FE8, #7C6EFF)', color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 6px 24px rgba(91,79,232,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
              {loading ? '✦ Creating account...' : 'Create Account →'}
            </button>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', textAlign: 'center' }}>By signing up you agree to our Terms & Privacy Policy.</p>
          </form>
        </div>
      </div>
      <style>{`.auth-left { display: flex !important; } @media (max-width: 768px) { .auth-left { display: none !important; } }`}</style>
    </div>
  );
}
