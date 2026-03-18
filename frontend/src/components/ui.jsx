// ─── Design tokens ───────────────────────────────────────────────────────────
export const C = {
  violet: '#5B4FE8', violetD: '#4840C8', violetL: 'rgba(91,79,232,0.15)', violetBorder: 'rgba(91,79,232,0.3)',
  amber: '#E6900A', amberL: 'rgba(230,144,10,0.15)', amberBorder: 'rgba(230,144,10,0.3)',
  coral: '#E84F3D', coralL: 'rgba(232,79,61,0.15)', coralBorder: 'rgba(232,79,61,0.3)',
  teal: '#0EA87D', tealL: 'rgba(14,168,125,0.15)', tealBorder: 'rgba(14,168,125,0.3)',
  purple: '#8B5CF6', purpleL: 'rgba(139,92,246,0.15)',
  gold: '#FAC775',
  surface: '#16161F', surface2: '#1C1C28', border: 'rgba(255,255,255,0.07)', borderMd: 'rgba(255,255,255,0.12)',
  text: '#F0EFF8', text2: 'rgba(255,255,255,0.6)', text3: 'rgba(255,255,255,0.35)',
};

export const CAT = {
  health:       { color: '#0EA87D', bg: 'rgba(14,168,125,0.15)',  border: 'rgba(14,168,125,0.3)',  icon: '❤️' },
  fitness:      { color: '#E84F3D', bg: 'rgba(232,79,61,0.15)',   border: 'rgba(232,79,61,0.3)',   icon: '💪' },
  learning:     { color: '#5B4FE8', bg: 'rgba(91,79,232,0.15)',   border: 'rgba(91,79,232,0.3)',   icon: '📚' },
  productivity: { color: '#E6900A', bg: 'rgba(230,144,10,0.15)',  border: 'rgba(230,144,10,0.3)',  icon: '⚡' },
  mindfulness:  { color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)', icon: '🧘' },
  other:        { color: '#8A8899', bg: 'rgba(138,136,153,0.15)', border: 'rgba(138,136,153,0.3)', icon: '✨' },
};

// ─── Reusable UI components ────────────────────────────────────────────────
export function Card({ children, style, hover = false, onClick }) {
  const [hov, setHov] = React.useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      style={{
        background: C.surface, border: `1px solid ${hov ? C.borderMd : C.border}`,
        borderRadius: 18, padding: 24,
        transform: hov ? 'translateY(-3px)' : 'none',
        boxShadow: hov ? '0 12px 40px rgba(0,0,0,0.35)' : 'none',
        transition: 'all 0.25s cubic-bezier(0.23,1,0.32,1)',
        cursor: onClick ? 'pointer' : 'default',
        ...style
      }}>{children}</div>
  );
}

export function Pill({ children, color, bg, border }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 100,
      fontSize: 11, fontWeight: 700,
      background: bg || 'rgba(91,79,232,0.15)',
      color: color || '#9B8EFF',
      border: `1px solid ${border || 'rgba(91,79,232,0.25)'}`,
    }}>{children}</span>
  );
}

export function CatPill({ category }) {
  const c = CAT[category] || CAT.other;
  return <Pill color={c.color} bg={c.bg} border={c.border}>{c.icon} {category}</Pill>;
}

export function Btn({ children, variant = 'primary', size = 'md', onClick, disabled, style, type }) {
  const [hov, setHov] = React.useState(false);
  const [active, setActive] = React.useState(false);
  const base = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, border: 'none', borderRadius: 10, fontFamily: 'inherit', fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all 0.15s ease', whiteSpace: 'nowrap', transform: active ? 'scale(0.96)' : hov && !disabled ? 'scale(1.02)' : 'scale(1)' };
  const sizes = { sm: { padding: '7px 14px', fontSize: 12 }, md: { padding: '11px 20px', fontSize: 14 }, lg: { padding: '14px 28px', fontSize: 16 } };
  const variants = {
    primary: { background: hov && !disabled ? '#4840C8' : '#5B4FE8', color: '#fff', boxShadow: hov && !disabled ? '0 6px 24px rgba(91,79,232,0.45)' : '0 3px 12px rgba(91,79,232,0.3)', opacity: disabled ? 0.5 : 1 },
    ghost: { background: hov ? 'rgba(255,255,255,0.07)' : 'transparent', color: hov ? '#fff' : C.text2, border: `1px solid ${C.border}`, opacity: disabled ? 0.5 : 1 },
    danger: { background: hov ? '#CC3D2D' : '#E84F3D', color: '#fff', boxShadow: hov ? '0 4px 16px rgba(232,79,61,0.35)' : 'none', opacity: disabled ? 0.5 : 1 },
    teal: { background: hov ? '#0B8C68' : '#0EA87D', color: '#fff', boxShadow: hov ? '0 4px 16px rgba(14,168,125,0.35)' : 'none', opacity: disabled ? 0.5 : 1 },
  };
  return <button type={type || 'button'} disabled={disabled} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => { setHov(false); setActive(false); }} onMouseDown={() => setActive(true)} onMouseUp={() => setActive(false)} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>{children}</button>;
}

export function Input({ label, type = 'text', value, onChange, placeholder, required, style }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</label>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text,
          background: '#1C1C28', border: `1.5px solid ${focused ? '#5B4FE8' : C.border}`,
          outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.15s',
          boxShadow: focused ? '0 0 0 3px rgba(91,79,232,0.15)' : 'none',
          ...style
        }} />
    </div>
  );
}

export function Select({ label, value, onChange, children, style }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</label>}
      <select value={value} onChange={onChange} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text,
          background: '#1C1C28', border: `1.5px solid ${focused ? '#5B4FE8' : C.border}`,
          outline: 'none', fontFamily: 'inherit', cursor: 'pointer',
          transition: 'border-color 0.15s', ...style
        }}>{children}</select>
    </div>
  );
}

export function StatCard({ icon, label, value, sub, color = '#5B4FE8', bg }) {
  return (
    <Card hover style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '20px 22px' }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: bg || 'rgba(91,79,232,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 800, color: C.text, lineHeight: 1, fontFamily: "'Instrument Serif', serif" }}>{value}</div>
        <div style={{ fontSize: 12, color: C.text3, marginTop: 4, fontWeight: 600 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: color, marginTop: 3, fontWeight: 600 }}>{sub}</div>}
      </div>
    </Card>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12, animation: 'fadeUp 0.4s ease both' }}>
      <div>
        <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: C.text, letterSpacing: '-0.02em', marginBottom: 4, lineHeight: 1.1 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 15, color: C.text3 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Toast({ msg, type = 'default', onDone }) {
  React.useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, [onDone]);
  const bg = { success: '#0EA87D', error: '#E84F3D', default: '#1C1C28' }[type] || '#1C1C28';
  return (
    <div style={{
      position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
      background: bg, color: '#fff', padding: '12px 24px', borderRadius: 100,
      fontSize: 14, fontWeight: 700, zIndex: 9999, whiteSpace: 'nowrap',
      boxShadow: '0 12px 40px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)',
      animation: 'popIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both'
    }}>{msg}</div>
  );
}

export function EmptyState({ icon, title, desc, action }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 40px', background: C.surface, border: `2px dashed ${C.border}`, borderRadius: 20, textAlign: 'center', animation: 'fadeUp 0.4s ease both' }}>
      <div style={{ fontSize: 52, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: C.text, marginBottom: 8 }}>{title}</h3>
      <p style={{ fontSize: 14, color: C.text3, maxWidth: 300, lineHeight: 1.65, marginBottom: action ? 24 : 0 }}>{desc}</p>
      {action}
    </div>
  );
}

export function Loading() {
  return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><div className="spinner" /></div>;
}

import React from 'react';
