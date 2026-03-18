import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import { C, CAT, Card, Btn, Loading, PageHeader, Toast } from '../components/ui.jsx';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function Calendar() {
  const [current, setCurrent] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [habitMap, setHabitMap] = useState({});
  const [dailyHabits, setDailyHabits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

  useEffect(() => {
    apiService.getHabits().then(habits => {
      const map = {};
      habits.forEach(h => (h.completedDates || []).forEach(cd => {
        const key = fmt(new Date(cd.date));
        map[key] = (map[key] || 0) + 1;
      }));
      setHabitMap(map);
    }).catch(console.error);
  }, [current]);

  useEffect(() => { loadDay(selected); }, [selected]);

  const loadDay = async date => {
    setLoading(true);
    try { setDailyHabits(await apiService.getDailyHabits(fmt(date))); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleComplete = async id => {
    try {
      const r = await apiService.completeHabit(id);
      setToast({ msg: `⚡ +${r.xpEarned} XP${r.starAwarded ? ' · ⭐ Star earned!' : ''}`, type: 'success' });
      loadDay(selected);
    } catch (e) { setToast({ msg: e.response?.data?.message || 'Error', type: 'error' }); }
  };

  const year = current.getFullYear(), month = current.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => i < firstDay ? null : i - firstDay + 1);

  const isToday = d => { const t = new Date(); return d === t.getDate() && month === t.getMonth() && year === t.getFullYear(); };
  const isSel = d => d === selected.getDate() && month === selected.getMonth() && year === selected.getFullYear();
  const comps = d => { if (!d) return 0; return habitMap[`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`] || 0; };
  const isFut = d => new Date(year, month, d) > new Date();

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <PageHeader title="Habit Calendar" subtitle="See your consistency at a glance." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>

        {/* Calendar */}
        <Card style={{ padding: '28px' }}>
          {/* Nav */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <button onClick={() => setCurrent(new Date(year, month-1, 1))} style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.border}`, color: C.text2, cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: C.text }}>{MONTHS[month]} {year}</h2>
            <button onClick={() => setCurrent(new Date(year, month+1, 1))} style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.border}`, color: C.text2, cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
            {DAYS_SHORT.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: C.text3, padding: '4px 0' }}>{d}</div>)}
          </div>

          {/* Date cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
            {cells.map((d, i) => {
              const c = comps(d);
              const sel = d && isSel(d), tod = d && isToday(d), fut = d && isFut(d);
              return (
                <button key={i} disabled={!d || fut} onClick={() => d && !fut && setSelected(new Date(year, month, d))} style={{
                  aspectRatio: '1', borderRadius: 10, border: sel ? `2px solid #5B4FE8` : tod ? `2px solid rgba(91,79,232,0.4)` : '1px solid transparent',
                  background: sel ? '#5B4FE8' : c > 0 ? 'rgba(14,168,125,0.2)' : tod ? 'rgba(91,79,232,0.1)' : 'transparent',
                  color: sel ? '#fff' : fut ? 'rgba(255,255,255,0.15)' : C.text,
                  cursor: d && !fut ? 'pointer' : 'default', fontSize: 13, fontWeight: sel || tod ? 700 : 400,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s', position: 'relative', gap: 2
                }}>
                  {d && <span>{d}</span>}
                  {d && c > 0 && (
                    <div style={{ display: 'flex', gap: 2 }}>
                      {Array.from({ length: Math.min(c, 3) }).map((_, idx) => (
                        <div key={idx} style={{ width: 3, height: 3, borderRadius: '50%', background: sel ? 'rgba(255,255,255,0.7)' : '#0EA87D' }} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
            {[['rgba(14,168,125,0.2)', '1px solid rgba(14,168,125,0.3)', 'Has completions'], ['rgba(91,79,232,0.1)', '2px solid rgba(91,79,232,0.4)', 'Today'], ['#5B4FE8', 'none', 'Selected']].map(([bg, border, label]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, background: bg, border }} />
                <span style={{ fontSize: 11, color: C.text3 }}>{label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Daily panel */}
        <Card style={{ padding: '24px', position: 'sticky', top: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: C.text, marginBottom: 4 }}>
              {selected.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </div>
            <div style={{ fontSize: 13, color: C.text3 }}>{dailyHabits.filter(h => h.completedToday).length} / {dailyHabits.length} complete</div>
          </div>

          {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}><div className="spinner" /></div>
          : dailyHabits.length === 0 ? <div style={{ textAlign: 'center', padding: '40px 20px', color: C.text3 }}>📅<br /><br />No habits found</div>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dailyHabits.map(h => {
                const c = CAT[h.category] || CAT.other;
                const done = h.completedToday;
                const isToday_ = fmt(selected) === fmt(new Date());
                return (
                  <div key={h._id} style={{ padding: '12px 14px', borderRadius: 12, background: done ? 'rgba(14,168,125,0.12)' : 'rgba(255,255,255,0.04)', border: `1px solid ${done ? 'rgba(14,168,125,0.25)' : C.border}`, display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${done ? '#0EA87D' : c.color + '60'}`, background: done ? 'rgba(14,168,125,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                      {done ? '✓' : h.icon || c.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: done ? 'rgba(255,255,255,0.4)' : C.text, textDecoration: done ? 'line-through' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                      <div style={{ fontSize: 11, color: c.color, fontWeight: 600, marginTop: 2 }}>🔥 {h.streak?.current || 0}d</div>
                    </div>
                    {!done && isToday_ && (
                      <button onClick={() => handleComplete(h._id)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, background: '#5B4FE8', color: '#fff', border: 'none', cursor: 'pointer', flexShrink: 0, transition: 'all 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#4840C8'} onMouseLeave={e => e.currentTarget.style.background = '#5B4FE8'}>Done</button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
      <style>{`.spinner{width:28px;height:28px;border:3px solid rgba(255,255,255,0.08);border-top-color:#5B4FE8;border-radius:50%;animation:spin 0.7s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
