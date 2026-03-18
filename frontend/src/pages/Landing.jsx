import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

/* ─── Particle Canvas ─── */
function ParticleCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMouse = e => {
      const r = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    window.addEventListener('mousemove', onMouse);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * (W || 1200);
        this.y = Math.random() * (H || 800);
        this.size = Math.random() * 2.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() < 0.6 ? 248 : Math.random() < 0.5 ? 200 : 40;
      }
      update() {
        const dx = mouseRef.current.x - this.x;
        const dy = mouseRef.current.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          this.x -= dx * force * 0.04;
          this.y -= dy * force * 0.04;
        }
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = `hsl(${this.hue}, 75%, 65%)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < 120; i++) particles.push(new Particle());

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 90) {
            ctx.save();
            ctx.globalAlpha = (1 - d / 90) * 0.12;
            ctx.strokeStyle = '#7C6EFF';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, []);

  return (
    <canvas ref={canvasRef} style={{
      position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'
    }} />
  );
}

/* ─── Magnetic Button ─── */
function MagneticBtn({ children, className, style, onClick, href, strength = 0.35 }) {
  const ref = useRef(null);
  const bound = useRef({});

  const onMove = useCallback(e => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = (e.clientX - cx) * strength;
    const dy = (e.clientY - cy) * strength;
    el.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`;
  }, [strength]);

  const onLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate(0,0) scale(1)';
  }, []);

  const el = href
    ? <a ref={ref} href={href} className={className} style={{ ...style, transition: 'transform 0.25s cubic-bezier(0.23,1,0.32,1), box-shadow 0.25s ease' }} onMouseMove={onMove} onMouseLeave={onLeave}>{children}</a>
    : <button ref={ref} className={className} style={{ ...style, transition: 'transform 0.25s cubic-bezier(0.23,1,0.32,1), box-shadow 0.25s ease' }} onMouseMove={onMove} onMouseLeave={onLeave} onClick={onClick}>{children}</button>;

  return el;
}

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ─── Reveal wrapper ─── */
function Reveal({ children, delay = 0, from = 'bottom', className = '' }) {
  const [ref, visible] = useScrollReveal(0.1);
  const transforms = { bottom: 'translateY(40px)', left: 'translateX(-40px)', right: 'translateX(40px)', scale: 'scale(0.88)' };
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : transforms[from] || transforms.bottom,
      transition: `opacity 0.7s ease ${delay}s, transform 0.7s cubic-bezier(0.23,1,0.32,1) ${delay}s`
    }}>
      {children}
    </div>
  );
}

/* ─── Typewriter ─── */
function Typewriter({ words, speed = 80 }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    if (pause) { const t = setTimeout(() => setPause(false), 1800); return () => clearTimeout(t); }
    const word = words[idx % words.length];
    const t = setTimeout(() => {
      if (!deleting) {
        setText(word.slice(0, text.length + 1));
        if (text.length + 1 === word.length) { setPause(true); setDeleting(true); }
      } else {
        setText(word.slice(0, text.length - 1));
        if (text.length === 0) { setDeleting(false); setIdx(i => i + 1); }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(t);
  }, [text, deleting, pause, idx, words, speed]);

  return <span>{text}<span style={{ opacity: 0.6, animation: 'blink 1s infinite' }}>|</span></span>;
}

/* ─── Counter ─── */
function Counter({ to, suffix = '', duration = 2000 }) {
  const [val, setVal] = useState(0);
  const [ref, vis] = useScrollReveal(0.3);
  const started = useRef(false);

  useEffect(() => {
    if (!vis || started.current) return;
    started.current = true;
    const steps = 60;
    const inc = to / steps;
    let cur = 0, step = 0;
    const t = setInterval(() => {
      step++;
      cur = Math.min(to, Math.round(cur + inc));
      setVal(cur);
      if (step >= steps) clearInterval(t);
    }, duration / steps);
  }, [vis, to, duration]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ─── Live Habit Demo ─── */
const DEMO_HABITS = [
  { id: 1, name: 'Morning Run', icon: '🏃', cat: 'Fitness', xp: 15, streak: 12 },
  { id: 2, name: 'Read 20 pages', icon: '📚', cat: 'Learning', xp: 10, streak: 7 },
  { id: 3, name: 'Meditate 10 min', icon: '🧘', cat: 'Mindfulness', xp: 10, streak: 3 },
  { id: 4, name: 'Drink 8 glasses', icon: '💧', cat: 'Health', xp: 8, streak: 21 },
];

const CAT_COLORS = { Fitness: '#E84F3D', Learning: '#5B4FE8', Mindfulness: '#8B5CF6', Health: '#0EA87D' };

function LiveDemo() {
  const [done, setDone] = useState(new Set());
  const [xpPop, setXpPop] = useState(null);
  const [totalXP, setTotalXP] = useState(340);
  const [level, setLevel] = useState(12);
  const [streak, setStreak] = useState(47);

  const complete = (habit) => {
    if (done.has(habit.id)) return;
    setDone(prev => new Set([...prev, habit.id]));
    setXpPop({ id: habit.id, xp: habit.xp });
    setTotalXP(x => x + habit.xp);
    if (totalXP + habit.xp >= 400) setLevel(l => l + 1);
    setTimeout(() => setXpPop(null), 1500);
  };

  const xpPct = Math.min(100, ((totalXP % 100) / 100) * 100);
  const doneCount = done.size;

  return (
    <div style={{
      background: '#0D0D14', borderRadius: 24, padding: 28, maxWidth: 400, width: '100%',
      border: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden'
    }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,79,232,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Today's Progress</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{doneCount}/{DEMO_HABITS.length} done</div>
        </div>
        {/* Ring */}
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6"/>
          <circle cx="32" cy="32" r="27" fill="none" stroke="#5B4FE8" strokeWidth="6"
            strokeDasharray={`${2 * Math.PI * 27}`}
            strokeDashoffset={`${2 * Math.PI * 27 * (1 - doneCount / DEMO_HABITS.length)}`}
            strokeLinecap="round" transform="rotate(-90 32 32)"
            style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.34,1.56,0.64,1)' }}
          />
          <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">
            {Math.round(doneCount / DEMO_HABITS.length * 100)}%
          </text>
        </svg>
      </div>

      {/* XP bar */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>
          <span>Level {level}</span><span>{totalXP % 100}/100 XP</span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)' }}>
          <div style={{
            height: '100%', borderRadius: 3, width: `${xpPct}%`,
            background: 'linear-gradient(90deg, #5B4FE8, #9B8EFF)',
            transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)'
          }} />
        </div>
      </div>

      {/* Streak badge */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 100, background: 'rgba(230,144,10,0.15)', border: '1px solid rgba(230,144,10,0.25)' }}>
          <span style={{ fontSize: 14 }}>🔥</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#E6900A' }}>{streak}-day streak</span>
        </div>
        {doneCount === DEMO_HABITS.length && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 100, background: 'rgba(14,168,125,0.15)', border: '1px solid rgba(14,168,125,0.25)', animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}>
            <span style={{ fontSize: 14 }}>⭐</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#0EA87D' }}>Star earned!</span>
          </div>
        )}
      </div>

      {/* Habits */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {DEMO_HABITS.map((h, i) => {
          const isDone = done.has(h.id);
          const color = CAT_COLORS[h.cat];
          return (
            <div key={h.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 14px', borderRadius: 14,
              background: isDone ? `${color}18` : 'rgba(255,255,255,0.04)',
              border: `1px solid ${isDone ? color + '40' : 'rgba(255,255,255,0.06)'}`,
              cursor: isDone ? 'default' : 'pointer',
              transition: 'all 0.25s ease',
              animation: `slideIn 0.4s ease ${i * 0.07}s both`,
              position: 'relative', overflow: 'visible'
            }} onClick={() => complete(h)}>
              {/* Check */}
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                border: `2px solid ${isDone ? color : 'rgba(255,255,255,0.18)'}`,
                background: isDone ? color : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
                transform: isDone ? 'scale(1.08)' : 'scale(1)'
              }}>
                {isDone && <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7L5.5 10.5L12 4" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: isDone ? 'rgba(255,255,255,0.4)' : '#fff', textDecoration: isDone ? 'line-through' : 'none', transition: 'all 0.25s' }}>
                  {h.icon} {h.name}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: color, opacity: isDone ? 0.6 : 1 }}>{h.cat}</span>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>🔥 {h.streak}d</span>
                </div>
              </div>

              {isDone
                ? <span style={{ fontSize: 12, fontWeight: 700, color: color }}>+{h.xp} XP</span>
                : <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontWeight: 500 }}>Tap</span>
              }

              {/* XP pop */}
              {xpPop?.id === h.id && (
                <div style={{
                  position: 'absolute', right: 14, top: -8,
                  background: '#5B4FE8', color: '#fff', fontSize: 12, fontWeight: 800,
                  padding: '3px 10px', borderRadius: 100, zIndex: 10,
                  animation: 'xpPop 1.2s ease forwards'
                }}>+{h.xp} XP</div>
              )}
            </div>
          );
        })}
      </div>

      {doneCount === DEMO_HABITS.length && (
        <div style={{
          marginTop: 16, padding: '12px 16px', borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(91,79,232,0.25), rgba(14,168,125,0.15))',
          border: '1px solid rgba(91,79,232,0.3)', textAlign: 'center',
          animation: 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1)'
        }}>
          <div style={{ fontSize: 20, marginBottom: 4 }}>🎉</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>All habits complete!</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Star awarded · Streak maintained</div>
        </div>
      )}
    </div>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, title, desc, accent, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered ? '#fff' : 'rgba(255,255,255,0.03)',
          border: `1px solid ${hovered ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)'}`,
          borderRadius: 20, padding: '28px 24px',
          transition: 'all 0.3s cubic-bezier(0.23,1,0.32,1)',
          transform: hovered ? 'translateY(-6px)' : 'none',
          boxShadow: hovered ? '0 20px 60px rgba(0,0,0,0.4)' : 'none',
          cursor: 'default'
        }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: hovered ? accent + '22' : 'rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, marginBottom: 16,
          transition: 'all 0.3s ease',
          transform: hovered ? 'scale(1.1) rotate(-5deg)' : 'none'
        }}>{icon}</div>
        <h3 style={{
          fontSize: 17, fontWeight: 700, marginBottom: 8,
          color: hovered ? '#0D0D14' : '#fff',
          transition: 'color 0.3s ease'
        }}>{title}</h3>
        <p style={{
          fontSize: 14, lineHeight: 1.65,
          color: hovered ? '#5A5870' : 'rgba(255,255,255,0.5)',
          transition: 'color 0.3s ease'
        }}>{desc}</p>
      </div>
    </Reveal>
  );
}

/* ─── Testimonial ─── */
function TestimonialCard({ name, role, text, streak, avatar, delay }) {
  return (
    <Reveal delay={delay}>
      <div style={{
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20, padding: '24px', height: '100%'
      }}>
        <div style={{ display: 'flex', gap: 2, marginBottom: 16 }}>
          {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: 14, color: '#E6900A' }}>★</span>)}
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', marginBottom: 20, fontStyle: 'italic' }}>"{text}"</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: `linear-gradient(135deg, ${avatar[0]}, ${avatar[1]})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, fontWeight: 800, color: '#fff'
          }}>{name[0]}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{name}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{role}</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(230,144,10,0.15)', padding: '3px 10px', borderRadius: 100 }}>
            <span style={{ fontSize: 13 }}>🔥</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#E6900A' }}>{streak}d</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ─── Main Landing ─── */
export default function Landing() {
  const [navSolid, setNavSolid] = useState(false);
  const heroRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const fn = () => setNavSolid(window.scrollY > 60);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    const fn = e => setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', fn);
    return () => window.removeEventListener('mousemove', fn);
  }, []);

  const FEATURES = [
    { icon: '🔥', title: 'Streak Engine', desc: 'Lose a streak, feel it. Build one, own it. Momentum multipliers kick in at 7, 30, and 100 days.', accent: '#E84F3D', delay: 0 },
    { icon: '⚡', title: 'XP & Leveling', desc: 'Every habit earns XP. Hit milestones, unlock badges, watch your profile evolve as your discipline grows.', accent: '#5B4FE8', delay: 0.06 },
    { icon: '⚔️', title: 'Friend Battles', desc: "7-day XP races against friends. Real competition drives real results. Who's building more?", accent: '#E6900A', delay: 0.12 },
    { icon: '📊', title: 'Deep Analytics', desc: 'Heatmaps, category breakdowns, weekly trends. Know exactly where you\'re winning and where to push.', accent: '#0EA87D', delay: 0.18 },
    { icon: '🏆', title: 'Leaderboards', desc: 'Global and friend rankings. Your discipline, publicly ranked. The scoreboard doesn\'t lie.', accent: '#8B5CF6', delay: 0.24 },
    { icon: '🎁', title: 'Reward System', desc: 'Stars unlock real prizes. Common to legendary rarity. Habits that pay back.', accent: '#E84F3D', delay: 0.3 },
  ];

  const TESTIMONIALS = [
    { name: 'Priya M.', role: 'Product Manager', text: 'First habit app that made me feel something when I completed a task. The XP pop feels earned. 47-day streak and counting.', streak: 47, avatar: ['#5B4FE8', '#9B8EFF'], delay: 0 },
    { name: 'Rohan K.', role: 'Software Engineer', text: 'The XP battle system with my team changed everything. We all check in daily because nobody wants to lose. Unfair advantage.', streak: 31, avatar: ['#0EA87D', '#3BC9A0'], delay: 0.08 },
    { name: 'Ananya S.', role: 'Student', text: 'Analytics showed I was neglecting mindfulness. Saw it in the chart. Fixed it in a week. This is what data-driven habits look like.', streak: 22, avatar: ['#E6900A', '#F5B942'], delay: 0.16 },
  ];

  const parallaxX = (mousePos.x - 0.5) * 20;
  const parallaxY = (mousePos.y - 0.5) * 20;

  return (
    <div style={{ background: '#09090F', minHeight: '100vh', fontFamily: "'DM Sans', system-ui, sans-serif", overflowX: 'hidden' }}>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap');
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes popIn { 0%{opacity:0;transform:scale(0.7)} 60%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1)} }
        @keyframes xpPop { 0%{opacity:1;transform:translateY(0)} 100%{opacity:0;transform:translateY(-32px)} }
        @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes orbitSpin { from{transform:rotate(0deg) translateX(140px) rotate(0deg)} to{transform:rotate(360deg) translateX(140px) rotate(-360deg)} }
        @keyframes pulse-soft { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes gradient-shift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes reveal-line { from{width:0} to{width:100%} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: rgba(91,79,232,0.3); color: #fff; }
      `}</style>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        padding: '0 6vw',
        background: navSolid ? 'rgba(9,9,15,0.92)' : 'transparent',
        backdropFilter: navSolid ? 'blur(20px)' : 'none',
        borderBottom: navSolid ? '1px solid rgba(255,255,255,0.07)' : 'none',
        transition: 'all 0.4s ease'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9,
              background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 17, boxShadow: '0 4px 14px rgba(91,79,232,0.5)'
            }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: '#fff', letterSpacing: '-0.01em' }}>HabitFlow</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MagneticBtn href="/signin" style={{
              padding: '9px 20px', borderRadius: 10, fontSize: 14, fontWeight: 600,
              color: 'rgba(255,255,255,0.7)', background: 'transparent', border: 'none',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center'
            }}>Sign In</MagneticBtn>
            <MagneticBtn href="/signup" style={{
              padding: '9px 22px', borderRadius: 10, fontSize: 14, fontWeight: 700,
              background: 'linear-gradient(135deg, #5B4FE8, #7C6EFF)',
              color: '#fff', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(91,79,232,0.4)',
              display: 'inline-flex', alignItems: 'center', gap: 6
            }}>Get Started →</MagneticBtn>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section ref={heroRef} style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        padding: '100px 6vw 80px', position: 'relative', overflow: 'hidden'
      }}>
        <ParticleCanvas />

        {/* Deep background orbs */}
        <div style={{
          position: 'absolute', top: '20%', left: '15%', width: 500, height: 500,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,79,232,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
          transform: `translate(${parallaxX * -0.5}px, ${parallaxY * -0.5}px)`,
          transition: 'transform 0.1s linear'
        }} />
        <div style={{
          position: 'absolute', bottom: '10%', right: '10%', width: 400, height: 400,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,168,125,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
          transform: `translate(${parallaxX * 0.3}px, ${parallaxY * 0.3}px)`,
          transition: 'transform 0.1s linear'
        }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center', position: 'relative', zIndex: 1 }}>

          {/* LEFT */}
          <div>
            {/* Eyebrow */}
            <div style={{ animation: 'popIn 0.6s ease 0.1s both', marginBottom: 24 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(91,79,232,0.12)', border: '1px solid rgba(91,79,232,0.3)',
                borderRadius: 100, padding: '6px 16px'
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#5B4FE8', animation: 'pulse-soft 2s infinite' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#9B8EFF', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Gamified Habit Tracking</span>
              </div>
            </div>

            {/* Headline */}
            <h1 style={{ animation: 'popIn 0.7s ease 0.2s both', marginBottom: 10 }}>
              <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(44px, 5.5vw, 72px)', color: '#fff', lineHeight: 1.05, letterSpacing: '-0.025em' }}>
                Build habits that
              </div>
              <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(44px, 5.5vw, 72px)', lineHeight: 1.05, letterSpacing: '-0.025em' }}>
                <span style={{
                  background: 'linear-gradient(135deg, #7C6EFF, #C4BEFF, #5B4FE8)',
                  backgroundSize: '200% 200%',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  animation: 'gradient-shift 4s ease infinite'
                }}>
                  <Typewriter words={['actually stick.', 'make you grow.', 'build momentum.', 'change your life.']} />
                </span>
              </div>
            </h1>

            <p style={{
              animation: 'popIn 0.7s ease 0.35s both',
              fontSize: 18, color: 'rgba(255,255,255,0.55)', lineHeight: 1.75,
              maxWidth: 480, marginBottom: 40
            }}>
              The first habit tracker that turns consistency into a game you <em style={{ color: 'rgba(255,255,255,0.8)', fontStyle: 'normal' }}>actually want to play</em>. XP, streaks, leaderboards, friend battles — all in one place.
            </p>

            {/* CTAs */}
            <div style={{ animation: 'popIn 0.7s ease 0.45s both', display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 48 }}>
              <MagneticBtn href="/signup" style={{
                padding: '15px 32px', borderRadius: 12, fontSize: 16, fontWeight: 700,
                background: 'linear-gradient(135deg, #5B4FE8, #7C6EFF)',
                color: '#fff', border: 'none', cursor: 'pointer',
                boxShadow: '0 8px 32px rgba(91,79,232,0.45)',
                display: 'inline-flex', alignItems: 'center', gap: 8
              }}>Start for free <span style={{ fontSize: 18 }}>→</span></MagneticBtn>
              <MagneticBtn href="/signin" style={{
                padding: '15px 28px', borderRadius: 12, fontSize: 16, fontWeight: 600,
                background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.8)',
                border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 8,
                backdropFilter: 'blur(8px)'
              }}>Sign In</MagneticBtn>
            </div>

            {/* Social proof */}
            <div style={{ animation: 'popIn 0.7s ease 0.55s both', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex' }}>
                {['#5B4FE8','#E84F3D','#0EA87D','#E6900A','#8B5CF6'].map((c, i) => (
                  <div key={c} style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: `linear-gradient(135deg, ${c}, ${c}99)`,
                    border: '2px solid #09090F', marginLeft: i ? -10 : 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 800, color: '#fff', zIndex: 5 - i, position: 'relative'
                  }}>
                    {['R','P','A','M','K'][i]}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 1, marginBottom: 2 }}>
                  {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: 13, color: '#E6900A' }}>★</span>)}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>
                  Loved by <strong style={{ color: 'rgba(255,255,255,0.8)' }}>2,400+</strong> builders
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Live Demo */}
          <div style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            animation: 'floatY 5s ease-in-out infinite',
            transform: `translate(${parallaxX * 0.15}px, ${parallaxY * 0.15}px)`,
            transition: 'transform 0.1s linear'
          }}>
            <LiveDemo />
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, zIndex: 1
        }}>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll</span>
          <div style={{
            width: 1, height: 40, background: 'linear-gradient(180deg, rgba(91,79,232,0.7), transparent)',
            animation: 'floatY 2s ease-in-out infinite'
          }} />
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding: '80px 6vw', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
          {[
            { val: 94, suffix: '%', label: 'Completion rate with streaks', desc: 'vs 40% without' },
            { val: 3.2, suffix: '×', label: 'More consistent', desc: 'than solo tracking' },
            { val: 21, suffix: ' days', label: 'Avg habit formation', desc: 'down from 66 days' },
            { val: 50, suffix: 'K+', label: 'Habits built this month', desc: 'across all users' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: "'Instrument Serif', serif",
                  fontSize: 52, color: '#7C6EFF', lineHeight: 1, marginBottom: 8,
                  background: 'linear-gradient(135deg, #7C6EFF, #C4BEFF)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                }}>
                  <Counter to={typeof s.val === 'number' ? Math.round(s.val) : 50} suffix={s.suffix} />
                </div>
                <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', fontWeight: 600, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>{s.desc}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '120px 6vw', position: 'relative' }}>
        {/* Decorative orb */}
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(91,79,232,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#7C6EFF', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
                ✦ Built for the obsessed
              </div>
              <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(36px, 4.5vw, 54px)', color: '#fff', letterSpacing: '-0.02em', marginBottom: 20 }}>
                Not another checkbox app.
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.45)', maxWidth: 500, margin: '0 auto' }}>
                HabitFlow is engineered around one truth: people do things for rewards, not reminders.
              </p>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {FEATURES.map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '100px 6vw', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(36px, 4vw, 50px)', color: '#fff', letterSpacing: '-0.02em', marginBottom: 16 }}>
                Up and running in 60 seconds
              </h2>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 48 }}>
            {[
              { n: '01', title: 'Add your habits', desc: 'Choose categories, set frequencies, pick an icon. Your first habit in under a minute.', icon: '✏️' },
              { n: '02', title: 'Track daily', desc: 'One tap to complete. Watch XP accumulate, streaks grow, and your level rise.', icon: '🎯' },
              { n: '03', title: 'Compete & win', desc: 'Climb the global board. Challenge friends. Unlock prizes. The game never gets old.', icon: '🏆' },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1}>
                <div style={{ textAlign: 'center', padding: '32px 24px' }}>
                  <div style={{ fontSize: 40, marginBottom: 16, display: 'inline-block', animation: `floatY ${2.5 + i * 0.4}s ease-in-out infinite ${i * 0.3}s` }}>{s.icon}</div>
                  <div style={{
                    fontSize: 12, fontWeight: 800, color: 'rgba(91,79,232,0.6)',
                    letterSpacing: '0.08em', marginBottom: 12
                  }}>{s.n}</div>
                  <div style={{ position: 'relative', display: 'inline-block', marginBottom: 14 }}>
                    <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 24, color: '#fff' }}>{s.title}</h3>
                    <div style={{ height: 2, background: 'linear-gradient(90deg, #5B4FE8, transparent)', marginTop: 4, borderRadius: 1 }} />
                  </div>
                  <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '100px 6vw' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 60 }}>
              <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(36px, 4vw, 50px)', color: '#fff', letterSpacing: '-0.02em', marginBottom: 12 }}>
                Real streaks. Real results.
              </h2>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.4)' }}>Not marketing copy — actual users, actual days.</p>
            </div>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {TESTIMONIALS.map(t => <TestimonialCard key={t.name} {...t} />)}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '120px 6vw', position: 'relative', overflow: 'hidden' }}>
        {/* Animated background */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(91,79,232,0.2) 0%, rgba(9,9,15,0) 70%)',
          pointerEvents: 'none'
        }} />
        {/* Orbiting dots */}
        {[0, 72, 144, 216, 288].map((deg, i) => (
          <div key={i} style={{
            position: 'absolute', top: '50%', left: '50%', width: 8, height: 8,
            borderRadius: '50%', background: ['#5B4FE8','#E84F3D','#0EA87D','#E6900A','#8B5CF6'][i],
            opacity: 0.4,
            animation: `orbitSpin ${6 + i * 1.2}s linear ${i * -1.5}s infinite`,
            transformOrigin: '0 0'
          }} />
        ))}

        <div style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div style={{ fontSize: 56, marginBottom: 20, animation: 'floatY 4s ease-in-out infinite' }}>⚡</div>
            <h2 style={{
              fontFamily: "'Instrument Serif', serif",
              fontSize: 'clamp(40px, 5.5vw, 64px)', color: '#fff',
              letterSpacing: '-0.025em', lineHeight: 1.05, marginBottom: 20
            }}>
              Your streak starts<br /><span style={{
                background: 'linear-gradient(135deg, #7C6EFF, #C4BEFF)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
              }}>today.</span>
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.5)', marginBottom: 44, lineHeight: 1.7 }}>
              Join thousands building better habits with gamification that actually works.<br />
              Free forever. No credit card.
            </p>
            <MagneticBtn href="/signup" strength={0.25} style={{
              padding: '18px 44px', borderRadius: 14, fontSize: 18, fontWeight: 700,
              background: 'linear-gradient(135deg, #5B4FE8, #7C6EFF)',
              color: '#fff', border: 'none', cursor: 'pointer',
              boxShadow: '0 12px 48px rgba(91,79,232,0.5)',
              display: 'inline-flex', alignItems: 'center', gap: 10
            }}>
              Start Building Habits <span style={{ fontSize: 22 }}>→</span>
            </MagneticBtn>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 32 }}>
              {['Free to start', 'No credit card', 'Cancel anytime'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
                  <span style={{ color: '#0EA87D', fontWeight: 700 }}>✓</span> {t}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: '36px 6vw', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>⚡</div>
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 16, color: 'rgba(255,255,255,0.7)' }}>HabitFlow</span>
        </div>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.25)' }}>
          © 2025 HabitFlow · Built for the hackathon · Built for life.
        </p>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Dashboard', 'Leaderboard', 'Sign Up'].map(l => (
            <Link key={l} to={l === 'Sign Up' ? '/signup' : '/' + l.toLowerCase()} style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.8)'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.35)'}
            >{l}</Link>
          ))}
        </div>
      </footer>

      {/* Responsive */}
      <style>{`
        @media (max-width: 900px) {
          section > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          section > div[style*="grid-template-columns: repeat(3"] { grid-template-columns: 1fr !important; }
          section > div[style*="grid-template-columns: repeat(4"] { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 600px) {
          section > div[style*="grid-template-columns: repeat(4"] { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}
