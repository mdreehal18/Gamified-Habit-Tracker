// ══ Leaderboard ══════════════════════════════════════════════════════════════
import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useAuth } from '../context/AuthContext';
import { C, Card, Loading, Toast, PageHeader, EmptyState, Btn } from '../components/ui.jsx';

const BADGE_LABELS = { STREAK_7:'🔥 7-Day', STREAK_30:'🔥 30-Day', STREAK_100:'💎 100-Day', LEVEL_5:'⚡ Lv5', LEVEL_10:'⚡ Lv10', LEVEL_25:'💫 Lv25', WEEKLY_CHAMPION:'🏆 Weekly', MONTHLY_CHAMPION:'👑 Monthly' };

function UserRow({ user, rank, isMe, onChallenge }) {
  const [hov, setHov] = useState(false);
  const medals = ['🥇','🥈','🥉'];
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, background: isMe ? 'rgba(91,79,232,0.15)' : hov ? 'rgba(255,255,255,0.04)' : 'transparent', border: `1px solid ${isMe ? 'rgba(91,79,232,0.3)' : 'transparent'}`, transition: 'all 0.18s', marginBottom: 4 }}>
      <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
        {rank <= 3 ? <span style={{ fontSize: 22 }}>{medals[rank-1]}</span> : <span style={{ fontSize: 14, fontWeight: 800, color: C.text3 }}>#{rank}</span>}
      </div>
      <div style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800, color: '#fff', border: isMe ? '2px solid #5B4FE8' : '2px solid transparent' }}>
        {(user.firstName?.[0] || user.username?.[0] || '?').toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.username}</span>
          {isMe && <span style={{ fontSize: 10, background: '#5B4FE8', color: '#fff', padding: '2px 8px', borderRadius: 100, fontWeight: 700 }}>YOU</span>}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 3 }}>
          <span style={{ fontSize: 11, color: '#E6900A', fontWeight: 700 }}>🔥 {user.streak?.current || 0}d</span>
          <span style={{ fontSize: 11, color: '#9B8EFF', fontWeight: 700 }}>⚡ Lv.{user.level || 1}</span>
          <span style={{ fontSize: 11, color: '#FAC775', fontWeight: 700 }}>★ {user.stars || 0}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 18, fontWeight: 700, color: '#9B8EFF' }}>{(user.experience?.total || 0).toLocaleString()}</div>
        <div style={{ fontSize: 11, color: C.text3 }}>XP</div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 100 }}>
        {(user.badges || []).slice(0,2).map((b,i) => <span key={i} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 100, background: 'rgba(139,92,246,0.2)', color: '#B89EFF', fontWeight: 700 }}>{BADGE_LABELS[b.type] || '🏅'}</span>)}
      </div>
      {!isMe && onChallenge && (
        <button onClick={() => onChallenge(user)} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, background: hov ? '#5B4FE8' : 'rgba(91,79,232,0.15)', border: `1px solid rgba(91,79,232,0.3)`, color: hov ? '#fff' : '#9B8EFF', cursor: 'pointer', flexShrink: 0, transition: 'all 0.15s' }}>⚔️ Challenge</button>
      )}
    </div>
  );
}

export function Leaderboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('global');
  const [global, setGlobal] = useState([]);
  const [friends, setFriends] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    Promise.all([apiService.getLeaderboard(), apiService.getFriendLeaderboard(), apiService.getChallenges()])
      .then(([g,f,c]) => { setGlobal(g); setFriends(f); setChallenges(c); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleChallenge = async target => {
    try { await apiService.createChallenge(target._id); setToast({ msg: `⚔️ Challenge sent to ${target.firstName || target.username}!`, type: 'success' }); const c = await apiService.getChallenges(); setChallenges(c); }
    catch (e) { setToast({ msg: e.response?.data?.message || 'Error', type: 'error' }); }
  };

  if (loading) return <Loading />;
  const list = tab === 'global' ? global : friends;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <PageHeader title="🏆 Leaderboard" subtitle="Who's building the most momentum?" />
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 14, marginBottom: 24 }}>
        {[{k:'global',l:'🌍 Global'},{k:'friends',l:'👥 Friends'},{k:'challenges',l:`⚔️ Challenges${challenges.length ? ` (${challenges.length})` : ''}`}].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{ flex: 1, padding: '9px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', background: tab === t.k ? '#16161F' : 'transparent', color: tab === t.k ? C.text : C.text3, boxShadow: tab === t.k ? '0 2px 8px rgba(0,0,0,0.3)' : 'none', transition: 'all 0.15s' }}>{t.l}</button>
        ))}
      </div>

      {tab !== 'challenges' ? (
        list.length === 0
          ? <EmptyState icon={tab==='friends'?'👥':'🏆'} title={tab==='friends'?'No friends yet':'No data yet'} desc={tab==='friends'?'Add friends in Community to see them here.':'Be the first to earn XP!'} />
          : <Card style={{ padding: '12px' }}>{list.map((u,i) => <UserRow key={u._id} user={u} rank={i+1} isMe={u._id===user?._id} onChallenge={tab==='friends'?handleChallenge:null} />)}</Card>
      ) : (
        challenges.length === 0
          ? <EmptyState icon="⚔️" title="No active challenges" desc="Challenge a friend from the Friends tab to start a 7-day XP race!" />
          : challenges.map(c => {
            const isChallenger = c.challenger?._id === user?._id;
            const me = isChallenger ? c.challenger : c.challenged;
            const them = isChallenger ? c.challenged : c.challenger;
            const myGain = (me?.experience?.total || 0) - (isChallenger ? c.challengerStartXP : c.challengedStartXP);
            const theirGain = (them?.experience?.total || 0) - (isChallenger ? c.challengedStartXP : c.challengerStartXP);
            const daysLeft = Math.max(0, Math.ceil((new Date(c.endDate) - new Date()) / 86400000));
            const winning = myGain >= theirGain;
            return (
              <Card key={c._id} style={{ padding: '24px', marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                  <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, color: C.text }}>⚔️ 7-Day XP Race</span>
                  <span style={{ padding: '4px 12px', borderRadius: 100, fontSize: 12, fontWeight: 700, background: daysLeft > 0 ? 'rgba(14,168,125,0.15)' : 'rgba(255,255,255,0.06)', color: daysLeft > 0 ? '#0EA87D' : C.text3 }}>{daysLeft > 0 ? `${daysLeft}d left` : 'Ended'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                  {[{gain:myGain,label:'You',w:winning},{null:true},{gain:theirGain,label:them?.firstName||them?.username||'Opponent',w:!winning}].map((s,i) =>
                    s.null ? <div key="vs" style={{ textAlign: 'center', fontSize: 18, fontWeight: 800, color: C.text3 }}>vs</div>
                    : <div key={s.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 36, color: s.w ? '#0EA87D' : '#E84F3D', fontWeight: 700 }}>+{s.gain}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 4 }}>{s.label}</div>
                      <div style={{ fontSize: 11, color: C.text3 }}>XP gained</div>
                    </div>
                  )}
                </div>
                <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #5B4FE8, #9B8EFF)', width: `${myGain+theirGain===0 ? 50 : Math.round((myGain/(myGain+theirGain))*100)}%`, transition: 'width 0.8s ease' }} />
                </div>
              </Card>
            );
          })
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}
export default Leaderboard;
