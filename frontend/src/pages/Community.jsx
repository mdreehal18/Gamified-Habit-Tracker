// ══ Community ═════════════════════════════════════════════════════════════════
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import { C, Card, Btn, Loading, Toast, PageHeader, EmptyState } from '../components/ui.jsx';

function Avatar({ user, size = 44 }) {
  const colors = ['linear-gradient(135deg,#5B4FE8,#9B8EFF)', 'linear-gradient(135deg,#0EA87D,#3BC9A0)', 'linear-gradient(135deg,#E6900A,#FAC775)', 'linear-gradient(135deg,#E84F3D,#FF8070)', 'linear-gradient(135deg,#8B5CF6,#C4BEFF)'];
  const idx = (user?.firstName?.charCodeAt(0) || 0) % colors.length;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: colors[idx], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.35), fontWeight: 800, color: '#fff', flexShrink: 0 }}>
      {(user?.firstName?.[0] || user?.username?.[0] || '?').toUpperCase()}
    </div>
  );
}

function UserCard({ user, action }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderRadius: 14, background: hov ? 'rgba(255,255,255,0.04)' : C.surface, border: `1px solid ${hov ? C.borderMd : C.border}`, transition: 'all 0.2s', marginBottom: 8 }}>
      <Avatar user={user} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{user.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : user.username || user.email}</div>
        <div style={{ fontSize: 12, color: C.text3, marginTop: 3 }}>Level {user.level||1} · 🔥 {user.streak?.current||0}d streak</div>
      </div>
      {action}
    </div>
  );
}

export function Community() {
  const [tab, setTab] = useState('friends');
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [focused, setFocused] = useState(false);

  const load = async () => {
    try { const [p, r] = await Promise.all([apiService.getProfile(), apiService.getFriendRequests()]); setFriends(p.friends||[]); setRequests(r); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSearch = async e => { e.preventDefault(); if (!searchQ.trim()) return; setSearching(true); try { setResults(await apiService.searchUsers(searchQ)); } catch { } finally { setSearching(false); } };
  const sendReq = async id => { try { await apiService.sendFriendRequest(id); setToast({msg:'Friend request sent! 🎉',type:'success'}); setResults(r=>r.filter(u=>u._id!==id)); } catch(e){ setToast({msg:e.response?.data?.message||'Error',type:'error'}); } };
  const respond = async (reqId, status) => { try { await apiService.respondToFriendRequest(reqId, status); setToast({msg:status==='accepted'?'Friend added! 👋':'Request declined'}); load(); } catch{ setToast({msg:'Error',type:'error'}); } };
  const removeFriend = async id => { if(!confirm('Remove friend?'))return; try { await apiService.removeFriend(id); setToast({msg:'Friend removed'}); load(); } catch{setToast({msg:'Error',type:'error'});} };

  if (loading) return <Loading />;
  const TABS = [{k:'friends',l:`👥 Friends (${friends.length})`},{k:'requests',l:`📩 Requests${requests.length?` (${requests.length})`:''}`},{k:'discover',l:'🔍 Find People'}];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <PageHeader title="Community" subtitle="Accountability is the secret weapon." />
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 14, marginBottom: 24 }}>
        {TABS.map(t => <button key={t.k} onClick={() => setTab(t.k)} style={{ flex:1, padding:'9px 12px', borderRadius:10, fontSize:13, fontWeight:700, border:'none', cursor:'pointer', background:tab===t.k?'#16161F':'transparent', color:tab===t.k?C.text:C.text3, boxShadow:tab===t.k?'0 2px 8px rgba(0,0,0,0.3)':'none', transition:'all 0.15s' }}>{t.l}</button>)}
      </div>

      {tab==='friends' && (friends.length===0
        ? <EmptyState icon="👥" title="No friends yet" desc="Find people to connect with and hold each other accountable." action={<Btn onClick={()=>setTab('discover')}>Find People</Btn>} />
        : friends.map(f => <UserCard key={f._id} user={f} action={<button onClick={()=>removeFriend(f._id)} style={{padding:'6px 12px',borderRadius:8,fontSize:11,fontWeight:700,background:'rgba(232,79,61,0.1)',border:'1px solid rgba(232,79,61,0.2)',color:'#FF8070',cursor:'pointer'}}>Remove</button>} />)
      )}

      {tab==='requests' && (requests.length===0
        ? <EmptyState icon="📩" title="No pending requests" desc="When someone sends you a request, it'll appear here." />
        : requests.map(r => <UserCard key={r._id} user={r.from} action={
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>respond(r._id,'accepted')} style={{padding:'7px 14px',borderRadius:8,fontSize:12,fontWeight:700,background:'#0EA87D',color:'#fff',border:'none',cursor:'pointer'}}>✓ Accept</button>
            <button onClick={()=>respond(r._id,'rejected')} style={{padding:'7px 12px',borderRadius:8,fontSize:12,fontWeight:700,background:'rgba(255,255,255,0.06)',color:C.text3,border:`1px solid ${C.border}`,cursor:'pointer'}}>✕</button>
          </div>
        } />)
      )}

      {tab==='discover' && (
        <div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="Search by name, username or email..." onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={{ width:'100%', padding:'12px 14px 12px 42px', borderRadius:10, fontSize:14, color:C.text, background:'#1C1C28', border:`1.5px solid ${focused?'#5B4FE8':C.border}`, outline:'none', fontFamily:'inherit', transition:'all 0.15s' }} />
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:18 }}>🔍</span>
            </div>
            <Btn type="submit" disabled={searching}>{searching?'...':'Search'}</Btn>
          </form>
          {results.length===0 && searchQ && !searching && <div style={{ textAlign:'center', padding:'60px 40px', color:C.text3 }}>No users found for "{searchQ}"</div>}
          {results.map(u => <UserCard key={u._id} user={u} action={<button onClick={()=>sendReq(u._id)} style={{padding:'7px 14px',borderRadius:8,fontSize:12,fontWeight:700,background:'#5B4FE8',color:'#fff',border:'none',cursor:'pointer',transition:'all 0.15s'}} onMouseEnter={e=>e.currentTarget.style.background='#4840C8'} onMouseLeave={e=>e.currentTarget.style.background='#5B4FE8'}>+ Add</button>} />)}
        </div>
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={()=>setToast(null)} />}
    </div>
  );
}
export default Community;
