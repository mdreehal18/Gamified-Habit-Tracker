import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { C, Card, Loading, Toast, PageHeader, EmptyState } from '../components/ui.jsx';

const RARITY = {
  common:    { l:'Common',    c:'#8A8899', bg:'rgba(138,136,153,0.15)', border:'rgba(138,136,153,0.25)' },
  rare:      { l:'Rare',      c:'#5B4FE8', bg:'rgba(91,79,232,0.15)',   border:'rgba(91,79,232,0.3)' },
  epic:      { l:'Epic',      c:'#8B5CF6', bg:'rgba(139,92,246,0.15)', border:'rgba(139,92,246,0.3)' },
  legendary: { l:'Legendary', c:'#E6900A', bg:'rgba(230,144,10,0.15)',  border:'rgba(230,144,10,0.3)' },
};

function PrizeCard({ prize, onClaim }) {
  const [hov, setHov] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const r = RARITY[prize.rarity] || RARITY.common;

  const claim = async () => { setClaiming(true); try { await onClaim(prize._id); } finally { setClaiming(false); } };

  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ background: hov ? '#1C1C28' : C.surface, border: `2px solid ${prize.claimed ? 'rgba(14,168,125,0.4)' : prize.canClaim ? r.border : C.border}`, borderRadius: 18, padding: '24px', transition: 'all 0.25s cubic-bezier(0.23,1,0.32,1)', transform: hov && !prize.claimed && prize.canClaim ? 'translateY(-4px)' : 'none', boxShadow: hov && prize.canClaim ? `0 16px 48px rgba(0,0,0,0.4)` : 'none', position: 'relative', overflow: 'hidden' }}>
      {/* Rarity badge */}
      <div style={{ position: 'absolute', top: 14, right: 14, padding: '3px 10px', borderRadius: 100, background: r.bg, border: `1px solid ${r.border}`, fontSize: 10, fontWeight: 800, color: r.c, letterSpacing: '0.07em', textTransform: 'uppercase' }}>{r.l}</div>

      {/* Ambient glow */}
      {prize.canClaim && !prize.claimed && <div style={{ position: 'absolute', top: -40, left: '50%', transform: 'translateX(-50%)', width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${r.c}25 0%, transparent 70%)`, pointerEvents: 'none' }} />}

      <div style={{ fontSize: 52, textAlign: 'center', marginBottom: 12 }}>{prize.image}</div>
      <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: C.text, textAlign: 'center', marginBottom: 8 }}>{prize.name}</h3>
      <p style={{ fontSize: 13, color: C.text3, textAlign: 'center', lineHeight: 1.6, marginBottom: 16 }}>{prize.description}</p>

      {/* Requirements */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        {prize.requirements.stars > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 100, background: 'rgba(250,199,117,0.15)', color: '#FAC775' }}>★ {prize.requirements.stars} stars</span>}
        {prize.requirements.streak > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 100, background: 'rgba(230,144,10,0.15)', color: '#E6900A' }}>🔥 {prize.requirements.streak}d streak</span>}
        {prize.requirements.level > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 100, background: 'rgba(91,79,232,0.15)', color: '#9B8EFF' }}>⚡ Level {prize.requirements.level}</span>}
      </div>

      {prize.reward?.xpBonus > 0 && <div style={{ textAlign: 'center', marginBottom: 14, fontSize: 12, color: '#9B8EFF', fontWeight: 700 }}>🎁 Reward: +{prize.reward.xpBonus} XP</div>}

      {prize.claimed
        ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px', borderRadius: 12, background: 'rgba(14,168,125,0.15)', border: '1px solid rgba(14,168,125,0.3)', color: '#0EA87D', fontSize: 14, fontWeight: 700 }}>✓ Claimed</div>
        : prize.canClaim
          ? <button onClick={claim} disabled={claiming} style={{ width: '100%', padding: '12px', borderRadius: 12, background: `linear-gradient(135deg, ${r.c}, ${r.c}BB)`, color: '#fff', border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', boxShadow: `0 4px 16px ${r.c}40` }}>
            {claiming ? '✦ Claiming...' : '🎁 Claim Prize'}
          </button>
          : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', color: C.text3, fontSize: 13, fontWeight: 600 }}>🔒 Requirements not met</div>
      }
    </div>
  );
}

export default function Prizes() {
  const { user } = useAuth();
  const [prizes, setPrizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const token = localStorage.getItem('habitflow_token');

  const load = async () => { try { const r = await fetch('/api/prizes', { headers: { Authorization: `Bearer ${token}` } }); setPrizes(await r.json() || []); } catch (e) { console.error(e); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const handleClaim = async id => {
    const r = await fetch(`/api/prizes/${id}/claim`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    const d = await r.json();
    if (d.message === 'Prize claimed!') { setToast({ msg: `🎉 Claimed! ${d.xpBonus ? `+${d.xpBonus} XP` : ''}`, type: 'success' }); load(); }
    else setToast({ msg: d.message, type: 'error' });
  };

  const claimable = prizes.filter(p => p.canClaim && !p.claimed).length;
  const claimed = prizes.filter(p => p.claimed).length;
  const filtered = prizes.filter(p => filter === 'all' ? true : filter === 'available' ? p.canClaim && !p.claimed : filter === 'claimed' ? p.claimed : !p.canClaim && !p.claimed);

  if (loading) return <Loading />;

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: C.text, letterSpacing: '-0.02em', marginBottom: 4 }}>Prizes & Rewards</h1>
          <p style={{ fontSize: 15, color: C.text3 }}>
            Earn prizes by hitting milestones.{claimable > 0 && <span style={{ color: '#0EA87D', fontWeight: 700 }}> 🎉 {claimable} ready to claim!</span>}
          </p>
        </div>
        <Card style={{ display: 'flex', gap: 16, padding: '12px 18px' }}>
          {[['⭐', user?.stars || 0, 'Stars'], ['🔥', `${user?.streak?.current || 0}d`, 'Streak'], ['⚡', `Lv.${user?.level || 1}`, 'Level']].map(([i, v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.text, lineHeight: 1 }}>{i} {v}</div>
              <div style={{ fontSize: 11, color: C.text3, marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </Card>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 14, marginBottom: 24 }}>
        {[{k:'all',l:`All (${prizes.length})`},{k:'available',l:`🟢 Available (${claimable})`},{k:'claimed',l:`✅ Claimed (${claimed})`},{k:'locked',l:'🔒 Locked'}].map(t=>(
          <button key={t.k} onClick={()=>setFilter(t.k)} style={{ flex:1, padding:'9px 10px', borderRadius:10, fontSize:12, fontWeight:700, border:'none', cursor:'pointer', background:filter===t.k?'#16161F':'transparent', color:filter===t.k?C.text:C.text3, boxShadow:filter===t.k?'0 2px 8px rgba(0,0,0,0.3)':'none', transition:'all 0.15s' }}>{t.l}</button>
        ))}
      </div>

      {filtered.length === 0
        ? <EmptyState icon={filter==='claimed'?'🏆':filter==='available'?'😅':'🎯'} title="Nothing here" desc={filter==='claimed'?'No prizes claimed yet.':filter==='available'?'Keep building habits to meet requirements!':'No prizes match this filter.'} />
        : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {filtered.map(p => <PrizeCard key={p._id} prize={p} onClaim={handleClaim} />)}
        </div>
      }

      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');`}</style>
    </div>
  );
}
