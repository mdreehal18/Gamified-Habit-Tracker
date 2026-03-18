// ══════════════════════════════════════
// Statistics.jsx
// ══════════════════════════════════════
import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import { C, CAT, Card, StatCard, Loading, PageHeader } from '../components/ui.jsx';

function WeekBar({ data }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d => d.total), 1);
  return (
    <Card style={{ padding: '24px' }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.text3, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 20 }}>Last 7 Days</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120 }}>
        {data.map((d, i) => {
          const today = i === data.length - 1;
          const h = Math.max(4, (d.total / max) * 100);
          const filled = d.total ? (d.completed / d.total) * h : 0;
          return (
            <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: d.completed === d.total && d.total ? C.teal : C.text3 }}>
                {d.completed}/{d.total}
              </div>
              <div style={{ width: '100%', height: h, borderRadius: 8, background: 'rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden', border: today ? `1px solid ${C.violet}50` : 'none' }}>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: filled, background: today ? 'linear-gradient(180deg, #9B8EFF, #5B4FE8)' : d.completed === d.total && d.total ? '#0EA87D' : '#5B4FE8', borderRadius: 6, transition: 'height 0.8s cubic-bezier(0.34,1.2,0.64,1)' }} />
              </div>
              <div style={{ fontSize: 11, color: today ? '#9B8EFF' : C.text3, fontWeight: today ? 700 : 400 }}>{d.label}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function Statistics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { apiService.getHabitStats().then(setStats).catch(console.error).finally(() => setLoading(false)); }, []);
  if (loading) return <Loading />;
  const xpPct = Math.min(100, ((stats?.experience?.current || 0) / (stats?.experience?.nextLevel || 100)) * 100);
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <PageHeader title="Statistics" subtitle="Track your progress and spot patterns." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard icon="🎯" label="Total Habits" value={stats?.totalHabits || 0} color={C.violet} bg={C.violetL} />
        <StatCard icon="✅" label="Done Today" value={stats?.completedToday || 0} sub={`${stats?.completionRate || 0}% rate`} color={C.teal} bg={C.tealL} />
        <StatCard icon="🔥" label="Streak" value={`${stats?.currentStreak || 0}d`} sub={`Best: ${stats?.longestStreak || 0}d`} color={C.amber} bg={C.amberL} />
        <StatCard icon="📈" label="Completions" value={(stats?.totalCompletions || 0).toLocaleString()} color={C.purple} bg={C.purpleL} />
        <StatCard icon="⭐" label="Stars" value={stats?.stars || 0} color="#FAC775" bg="rgba(250,199,117,0.15)" />
        <StatCard icon="🏅" label="Badges" value={stats?.badges?.length || 0} color={C.violet} bg={C.violetL} />
      </div>

      {/* XP card */}
      <Card style={{ padding: '24px', marginBottom: 20, background: 'linear-gradient(135deg, #16161F, #1C1040)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Level Progress</div>
            <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 36, color: '#fff', lineHeight: 1 }}>Level {stats?.level || 1}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Total XP</div>
            <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, color: '#9B8EFF' }}>{(stats?.experience?.total || 0).toLocaleString()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>
          <span>{stats?.experience?.current || 0} XP</span><span>{stats?.experience?.nextLevel || 100} XP</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.08)' }}>
          <div style={{ height: '100%', borderRadius: 4, width: `${xpPct}%`, background: 'linear-gradient(90deg, #5B4FE8, #9B8EFF)', transition: 'width 1s cubic-bezier(0.34,1.2,0.64,1)' }} />
        </div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)', marginTop: 8 }}>{Math.round((stats?.experience?.nextLevel || 100) - (stats?.experience?.current || 0))} XP to Level {(stats?.level || 1) + 1}</div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <WeekBar data={stats?.weekData} />
        <Card style={{ padding: '24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.text3, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 20 }}>Category Breakdown</div>
          {Object.entries(stats?.categoryStats || {}).length === 0
            ? <div style={{ color: C.text3, fontSize: 14 }}>No data yet. Complete some habits!</div>
            : Object.entries(stats.categoryStats).map(([cat, data]) => {
              const c = CAT[cat] || CAT.other;
              const xp = stats.categoryProgress?.[cat]?.xp || 0;
              return (
                <div key={cat} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: c.color, fontWeight: 700 }}>{c.icon} {cat}</span>
                    <span style={{ fontSize: 12, color: C.text3 }}>{data.completions} done · Lv.{stats.categoryProgress?.[cat]?.level || 1}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)' }}>
                    <div style={{ height: '100%', borderRadius: 3, width: `${Math.min(100, xp % 100)}%`, background: c.color, transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              );
            })}
        </Card>
      </div>

      {stats?.badges?.length > 0 && (
        <Card style={{ padding: '24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.text3, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 16 }}>Badges Earned</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {stats.badges.map((b, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 100, background: C.violetL, border: `1px solid ${C.violetBorder}`, fontSize: 12, fontWeight: 700, color: '#9B8EFF' }}>
                🏅 {b.type?.replace(/_/g, ' ')}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
export default Statistics;
