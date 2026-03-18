import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import { C, CAT, Card, Btn, CatPill, StatCard, PageHeader, Toast, EmptyState, Loading } from '../components/ui.jsx';

const ICONS = ['⭐','💪','📚','🏃','🧘','💧','🎯','✍️','🎵','🌿','⚡','🔥','🧠','🎨','🏋️','🚴'];
const CATS = Object.keys(CAT);

function HabitCard({ habit, onComplete, onDelete, onEdit }) {
  const [completing, setCompleting] = useState(false);
  const [xpPop, setXpPop] = useState(null);
  const [hov, setHov] = useState(false);
  const c = CAT[habit.category] || CAT.other;
  const done = habit.completedToday;

  const handleComplete = async () => {
    if (done || completing) return;
    setCompleting(true);
    try {
      const result = await onComplete(habit._id);
      if (result?.xpEarned) setXpPop(result.xpEarned);
      setTimeout(() => setXpPop(null), 1600);
    } finally { setCompleting(false); }
  };

  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      background: done ? `${c.bg}` : C.surface,
      border: `1px solid ${done ? c.border : hov ? C.borderMd : C.border}`,
      borderRadius: 16, padding: '16px 18px',
      display: 'flex', alignItems: 'center', gap: 14,
      transition: 'all 0.25s cubic-bezier(0.23,1,0.32,1)',
      transform: hov && !done ? 'translateY(-2px)' : 'none',
      boxShadow: hov && !done ? '0 8px 28px rgba(0,0,0,0.3)' : 'none',
      position: 'relative', overflow: 'visible',
      animation: 'fadeUp 0.35s ease both'
    }}>
      {/* Complete button */}
      <button onClick={handleComplete} disabled={done || completing} style={{
        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
        border: `2px solid ${done ? c.color : 'rgba(255,255,255,0.18)'}`,
        background: done ? c.color : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: done ? 'default' : 'pointer', transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        transform: done ? 'scale(1.08)' : completing ? 'scale(0.9)' : 'scale(1)'
      }}>
        {done && <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7L5.5 10.5L12 4" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        {completing && <div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />}
      </button>

      {/* Icon */}
      <div style={{ fontSize: 24, flexShrink: 0 }}>{habit.icon || c.icon}</div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: done ? 'rgba(255,255,255,0.35)' : C.text, textDecoration: done ? 'line-through' : 'none', transition: 'all 0.25s', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {habit.name}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
          <CatPill category={habit.category} />
          <span style={{ fontSize: 11, color: '#E6900A', fontWeight: 700 }}>🔥 {habit.streak?.current || 0}d</span>
          {done && <span style={{ fontSize: 11, color: c.color, fontWeight: 700 }}>✓ Done today</span>}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6, opacity: hov || done ? 1 : 0.4, transition: 'opacity 0.2s' }}>
        {!done && (
          <button onClick={() => onEdit(habit)} style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, cursor: 'pointer', color: C.text3, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(91,79,232,0.2)'; e.currentTarget.style.color = '#9B8EFF'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = C.text3; }}>✏️</button>
        )}
        <button onClick={() => onDelete(habit._id)} style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, cursor: 'pointer', color: C.text3, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(232,79,61,0.2)'; e.currentTarget.style.color = '#E84F3D'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = C.text3; }}>🗑️</button>
      </div>

      {/* XP pop animation */}
      {xpPop && (
        <div style={{ position: 'absolute', right: 60, top: -6, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', color: '#fff', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 100, boxShadow: '0 4px 16px rgba(91,79,232,0.5)', animation: 'xpFloat 1.6s ease forwards', zIndex: 20 }}>+{xpPop} XP ⚡</div>
      )}
    </div>
  );
}

function HabitModal({ habit, onClose, onSave }) {
  const [form, setForm] = useState({ name: habit?.name || '', description: habit?.description || '', category: habit?.category || 'other', frequency: habit?.frequency || 'daily', reminderTime: habit?.reminderTime || '', icon: habit?.icon || '⭐' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true);
    try { await onSave(form); onClose(); } finally { setSaving(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={onClose} />
      <div style={{ position: 'relative', background: '#16161F', border: `1px solid ${C.borderMd}`, borderRadius: 22, width: '100%', maxWidth: 500, padding: 32, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 32px 80px rgba(0,0,0,0.6)', animation: 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: C.text }}>{habit ? 'Edit Habit' : 'New Habit'}</h2>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.07)', border: 'none', color: C.text2, cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Icon picker */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ICONS.map(i => (
                <button key={i} type="button" onClick={() => set('icon', i)} style={{ width: 40, height: 40, borderRadius: 10, fontSize: 20, cursor: 'pointer', transition: 'all 0.15s', border: `2px solid ${form.icon === i ? '#5B4FE8' : 'rgba(255,255,255,0.08)'}`, background: form.icon === i ? 'rgba(91,79,232,0.2)' : 'rgba(255,255,255,0.04)', transform: form.icon === i ? 'scale(1.15)' : 'scale(1)' }}>{i}</button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Habit Name *</label>
            <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Morning Run" style={{ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text, background: '#1C1C28', border: `1.5px solid rgba(255,255,255,0.1)`, outline: 'none', fontFamily: 'inherit', width: '100%' }} onFocus={e => e.target.style.borderColor = '#5B4FE8'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="What does this habit involve?" rows={2} style={{ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text, background: '#1C1C28', border: `1.5px solid rgba(255,255,255,0.1)`, outline: 'none', fontFamily: 'inherit', width: '100%', resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#5B4FE8'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} style={{ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text, background: '#1C1C28', border: `1.5px solid rgba(255,255,255,0.1)`, outline: 'none', fontFamily: 'inherit', width: '100%' }}>
                {CATS.map(c => <option key={c} value={c}>{CAT[c].icon} {c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Frequency</label>
              <select value={form.frequency} onChange={e => set('frequency', e.target.value)} style={{ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text, background: '#1C1C28', border: `1.5px solid rgba(255,255,255,0.1)`, outline: 'none', fontFamily: 'inherit', width: '100%' }}>
                <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.text3, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>⏰ Reminder Time (optional)</label>
            <input type="time" value={form.reminderTime} onChange={e => set('reminderTime', e.target.value)} style={{ padding: '11px 14px', borderRadius: 10, fontSize: 14, color: C.text, background: '#1C1C28', border: `1.5px solid rgba(255,255,255,0.1)`, outline: 'none', fontFamily: 'inherit', width: '100%' }} />
          </div>

          <Btn type="submit" disabled={saving} size="lg" style={{ width: '100%', marginTop: 4 }}>
            {saving ? '✦ Saving...' : habit ? 'Save Changes' : '✦ Create Habit'}
          </Btn>
        </form>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [toast, setToast] = useState(null);
  const [filterCat, setFilterCat] = useState('all');

  const showToast = (msg, type = 'default') => setToast({ msg, type });

  const fetchAll = useCallback(async () => {
    try {
      const [h, s] = await Promise.all([apiService.getTodayHabits(), apiService.getHabitStats()]);
      setHabits(h); setStats(s);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleComplete = async id => {
    try {
      const result = await apiService.completeHabit(id);
      if (result?.starAwarded) showToast('⭐ Star awarded! All habits done!', 'success');
      else if (result?.newBadges?.length) showToast(`🏅 New badge: ${result.newBadges[0].type.replace(/_/g,' ')}!`, 'success');
      else showToast(`⚡ +${result?.xpEarned || 10} XP earned!`);
      await fetchAll(); await refreshUser();
      return result;
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this habit?')) return;
    try { await apiService.deleteHabit(id); showToast('Habit deleted'); fetchAll(); }
    catch { showToast('Error deleting', 'error'); }
  };

  const handleSave = async form => {
    try {
      if (editingHabit) { await apiService.updateHabit(editingHabit._id, form); showToast('✓ Habit updated!'); }
      else { await apiService.createHabit(form); showToast('✦ Habit created!', 'success'); }
      setEditingHabit(null); fetchAll();
    } catch { showToast('Error saving', 'error'); }
  };

  const filtered = filterCat === 'all' ? habits : habits.filter(h => h.category === filterCat);
  const done = habits.filter(h => h.completedToday).length;
  const pct = habits.length ? Math.round(done / habits.length * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return <Loading />;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}} @keyframes popIn{0%{opacity:0;transform:scale(0.85)}60%{transform:scale(1.05)}100%{opacity:1;transform:scale(1)}} @keyframes spin{to{transform:rotate(360deg)}} @keyframes xpFloat{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-40px)}}`}</style>

      {/* Header */}
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, animation: 'fadeUp 0.4s ease both' }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: C.text, letterSpacing: '-0.02em', marginBottom: 5 }}>
            {greeting}, {user?.firstName || 'there'} 👋
          </h1>
          <p style={{ fontSize: 15, color: C.text3 }}>
            {done === habits.length && habits.length > 0
              ? '🎉 All habits complete! You earned a star today.'
              : `${done} of ${habits.length} habits done · ${habits.length - done} remaining`}
          </p>
        </div>
        <Btn onClick={() => { setEditingHabit(null); setShowModal(true); }} size="md">
          ✦ New Habit
        </Btn>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        {/* Progress ring card */}
        <Card style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 22px', gridColumn: 'span 1' }}>
          <svg width="68" height="68" viewBox="0 0 68 68" style={{ flexShrink: 0 }}>
            <circle cx="34" cy="34" r="28" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6"/>
            <circle cx="34" cy="34" r="28" fill="none" stroke="url(#rg)" strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 28}`}
              strokeDashoffset={`${2 * Math.PI * 28 * (1 - pct / 100)}`}
              strokeLinecap="round" transform="rotate(-90 34 34)"
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34,1.2,0.64,1)' }}
            />
            <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#5B4FE8"/><stop offset="100%" stopColor="#9B8EFF"/></linearGradient></defs>
            <text x="34" y="38" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{pct}%</text>
          </svg>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.text, fontFamily: "'Instrument Serif', serif" }}>{done}/{habits.length}</div>
            <div style={{ fontSize: 12, color: C.text3, fontWeight: 600, marginTop: 3 }}>Today's habits</div>
          </div>
        </Card>
        <StatCard icon="🔥" label="Current Streak" value={`${stats?.currentStreak || 0}d`} sub={`Best: ${stats?.longestStreak || 0}d`} color={C.amber} bg={C.amberL} />
        <StatCard icon="⚡" label="Total XP" value={(stats?.experience?.total || 0).toLocaleString()} color={C.violet} bg={C.violetL} />
        <StatCard icon="⭐" label="Stars" value={stats?.stars || 0} color="#FAC775" bg="rgba(250,199,117,0.15)" />
        <StatCard icon="🏆" label="Level" value={stats?.level || 1} color={C.purple} bg={C.purpleL} />
      </div>

      {/* Category filter pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', ...CATS].map(cat => {
          const active = filterCat === cat;
          const c = cat === 'all' ? null : CAT[cat];
          return (
            <button key={cat} onClick={() => setFilterCat(cat)} style={{
              padding: '6px 14px', borderRadius: 100, fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer',
              background: active ? (c ? c.color : '#5B4FE8') : 'rgba(255,255,255,0.05)',
              color: active ? '#fff' : C.text3,
              transition: 'all 0.15s ease',
              boxShadow: active ? `0 3px 12px ${c ? c.color + '50' : 'rgba(91,79,232,0.4)'}` : 'none',
              transform: active ? 'scale(1.05)' : 'scale(1)'
            }}>
              {cat === 'all' ? '✦ All' : `${c.icon} ${cat.charAt(0).toUpperCase() + cat.slice(1)}`}
            </button>
          );
        })}
      </div>

      {/* Habits */}
      {filtered.length === 0 ? (
        <EmptyState icon="🎯" title={habits.length === 0 ? 'No habits yet' : 'No habits here'} desc={habits.length === 0 ? 'Create your first habit and start building momentum today.' : 'Try a different category.'} action={habits.length === 0 ? <Btn onClick={() => setShowModal(true)}>✦ Create First Habit</Btn> : null} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((h, i) => (
            <div key={h._id} style={{ animationDelay: `${i * 0.04}s` }}>
              <HabitCard habit={h} onComplete={handleComplete} onDelete={handleDelete} onEdit={h => { setEditingHabit(h); setShowModal(true); }} />
            </div>
          ))}
        </div>
      )}

      {showModal && <HabitModal habit={editingHabit} onClose={() => { setShowModal(false); setEditingHabit(null); }} onSave={handleSave} />}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}
