import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/dashboard',   emoji: '⚡', label: 'Dashboard' },
  { path: '/calendar',    emoji: '📅', label: 'Calendar' },
  { path: '/statistics',  emoji: '📊', label: 'Statistics' },
  { path: '/social',      emoji: '🌍', label: 'Social Feed' },
  { path: '/community',   emoji: '👥', label: 'Community' },
  { path: '/leaderboard', emoji: '🏆', label: 'Leaderboard' },
  { path: '/prizes',      emoji: '🎁', label: 'Prizes' },
  { path: '/profile',     emoji: '👤', label: 'Profile' },
];

const CAT_COLORS = { health: '#0EA87D', fitness: '#E84F3D', learning: '#5B4FE8', productivity: '#E6900A', mindfulness: '#8B5CF6', other: '#8A8899' };

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const xp = user?.experience?.current || 0;
  const nextXP = user?.experience?.nextLevel || 100;
  const xpPct = Math.min(100, (xp / nextXP) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0D0D14' }}>
      {/* Brand */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <Link to="/" onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, boxShadow: '0 4px 14px rgba(91,79,232,0.5)' }}>⚡</div>
          <div>
            <div style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 20, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1 }}>HabitFlow</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Build · Track · Win</div>
          </div>
        </Link>
      </div>

      {/* User card */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
            {(user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email?.split('@')[0]}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
              <span style={{ fontSize: 11, color: '#E6900A', fontWeight: 700 }}>🔥 {user?.streak?.current || 0}d</span>
              <span style={{ fontSize: 11, color: '#9B8EFF', fontWeight: 700 }}>⚡ Lv.{user?.level || 1}</span>
              <span style={{ fontSize: 11, color: '#FAC775', fontWeight: 700 }}>★ {user?.stars || 0}</span>
            </div>
          </div>
        </div>
        {/* XP Progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'rgba(255,255,255,0.3)', marginBottom: 5 }}>
            <span>{xp} XP</span><span>{nextXP} XP</span>
          </div>
          <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.08)' }}>
            <div style={{ height: '100%', width: `${xpPct}%`, borderRadius: 3, background: 'linear-gradient(90deg, #5B4FE8, #9B8EFF)', transition: 'width 0.8s cubic-bezier(0.34,1.2,0.64,1)' }} />
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 12px', overflowY: 'auto' }}>
        {NAV.map(({ path, emoji, label }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} onClick={onClose} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10, marginBottom: 2,
              background: active ? 'rgba(91,79,232,0.2)' : 'transparent',
              color: active ? '#9B8EFF' : 'rgba(255,255,255,0.45)',
              fontWeight: active ? 700 : 500, fontSize: 14,
              border: active ? '1px solid rgba(91,79,232,0.3)' : '1px solid transparent',
              transition: 'all 0.15s ease', textDecoration: 'none'
            }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; } }}
            >
              <span style={{ fontSize: 16, width: 20, textAlign: 'center' }}>{emoji}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Category XP mini */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Category Progress</div>
        {Object.entries(user?.categoryProgress || {}).filter(([, v]) => v.xp > 0).slice(0, 4).map(([cat, val]) => (
          <div key={cat} style={{ marginBottom: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span style={{ fontSize: 11, color: CAT_COLORS[cat] || '#8A8899', fontWeight: 600, textTransform: 'capitalize' }}>{cat}</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>Lv.{val.level}</span>
            </div>
            <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.08)' }}>
              <div style={{ height: '100%', width: `${Math.min(100, (val.xp % 100))}%`, borderRadius: 2, background: CAT_COLORS[cat] || '#5B4FE8', transition: 'width 0.6s ease' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <div style={{ padding: '12px' }}>
        <button onClick={() => { logout(); navigate('/'); }} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10, background: 'transparent',
          border: '1px solid transparent', color: 'rgba(255,255,255,0.3)',
          fontSize: 14, fontWeight: 500, cursor: 'pointer', textAlign: 'left',
          transition: 'all 0.15s ease'
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(232,79,61,0.1)'; e.currentTarget.style.color = '#E84F3D'; e.currentTarget.style.borderColor = 'rgba(232,79,61,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.borderColor = 'transparent'; }}
        >
          <span style={{ fontSize: 16 }}>🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#09090F', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { 0%{opacity:0;transform:scale(0.85)} 60%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1)} }
        .spinner { width:30px;height:30px;border:3px solid rgba(255,255,255,0.1);border-top-color:#5B4FE8;border-radius:50%;animation:spin 0.7s linear infinite; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        ::selection { background: rgba(91,79,232,0.35); color: #fff; }
      `}</style>

      {/* Desktop Sidebar */}
      <aside style={{ width: 228, flexShrink: 0, position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100, borderRight: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column' }} className="desktop-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile topbar */}
      <div style={{ display: 'none', position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: '#0D0D14', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '12px 16px', alignItems: 'center', justifyContent: 'space-between' }} className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg,#5B4FE8,#9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>⚡</div>
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: '#fff' }}>HabitFlow</span>
        </div>
        <button onClick={() => setMobileOpen(true)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer', padding: 4 }}>☰</button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={() => setMobileOpen(false)} />
          <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 260, boxShadow: '4px 0 24px rgba(0,0,0,0.4)' }}>
            <SidebarContent onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: 228, minHeight: '100vh', background: '#0F0F1A', padding: '36px 40px' }} className="main-content">
        {children}
      </main>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .mobile-topbar { display: flex !important; }
          .main-content { margin-left: 0 !important; padding: 72px 16px 24px !important; }
        }
      `}</style>
    </div>
  );
}
