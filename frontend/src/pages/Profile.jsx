import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import { C, Card, Btn, Loading, Toast, PageHeader } from '../components/ui.jsx';

const BADGE_META = {
  STREAK_7:   { l:'7-Day Streak',   i:'🔥', d:'7 days in a row',    c:'#E6900A', bg:'rgba(230,144,10,0.15)' },
  STREAK_30:  { l:'30-Day Streak',  i:'🔥', d:'30 days of discipline', c:'#E84F3D', bg:'rgba(232,79,61,0.15)' },
  STREAK_100: { l:'Centurion',      i:'💎', d:'100-day legend',      c:'#8B5CF6', bg:'rgba(139,92,246,0.15)' },
  LEVEL_5:    { l:'Rising Star',    i:'⚡', d:'Reached Level 5',     c:'#E6900A', bg:'rgba(230,144,10,0.15)' },
  LEVEL_10:   { l:'Dedicated',      i:'🏅', d:'Reached Level 10',    c:'#5B4FE8', bg:'rgba(91,79,232,0.15)' },
  LEVEL_25:   { l:'Elite',          i:'👑', d:'Reached Level 25',    c:'#FAC775', bg:'rgba(250,199,117,0.15)' },
  WEEKLY_CHAMPION: { l:'Weekly Champ', i:'🏆', d:'Won a challenge',  c:'#0EA87D', bg:'rgba(14,168,125,0.15)' },
};

const inp = focused => ({ width:'100%', padding:'11px 14px', borderRadius:10, fontSize:14, color:C.text, background:'#1C1C28', border:`1.5px solid ${focused?'#5B4FE8':'rgba(255,255,255,0.1)'}`, outline:'none', fontFamily:'inherit', transition:'all 0.15s' });

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName:'', lastName:'', bio:'' });
  const [notif, setNotif] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [focused, setFocused] = useState({});

  useEffect(() => { if (user) { setForm({ firstName:user.firstName||'', lastName:user.lastName||'', bio:user.bio||'' }); setNotif(user.notifications||{}); } }, [user]);

  const saveProfile = async () => { setSaving(true); try { await apiService.updateProfile(form); await refreshUser(); setEditing(false); setToast({msg:'✓ Profile updated!',type:'success'}); } catch { setToast({msg:'Error',type:'error'}); } finally { setSaving(false); } };
  const saveNotif = async () => { try { await apiService.updateNotificationSettings(notif); setToast({msg:'✓ Saved!',type:'success'}); } catch { setToast({msg:'Error',type:'error'}); } };

  const xpPct = Math.min(100, ((user?.experience?.current||0)/(user?.experience?.nextLevel||100))*100);
  const TABS = [{k:'profile',l:'👤 Profile'},{k:'badges',l:`🏅 Badges (${user?.badges?.length||0})`},{k:'notifications',l:'🔔 Notifications'}];

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Hero card */}
      <div style={{ background:'linear-gradient(135deg, #16161F, #1C1040)', borderRadius:22, padding:'32px', marginBottom:24, border:`1px solid rgba(91,79,232,0.2)`, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-60, right:-60, width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle, rgba(91,79,232,0.2) 0%, transparent 70%)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-40, left:-40, width:160, height:160, borderRadius:'50%', background:'radial-gradient(circle, rgba(14,168,125,0.1) 0%, transparent 70%)', pointerEvents:'none' }} />
        <div style={{ display:'flex', alignItems:'center', gap:20, position:'relative', zIndex:1 }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg, #5B4FE8, #9B8EFF)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:800, color:'#fff', border:'3px solid rgba(255,255,255,0.15)', flexShrink:0 }}>
            {(user?.firstName?.[0]||user?.email?.[0]||'U').toUpperCase()}
          </div>
          <div style={{ flex:1 }}>
            <h1 style={{ fontFamily:"'Instrument Serif', serif", fontSize:26, color:'#fff', marginBottom:4, letterSpacing:'-0.01em' }}>
              {user?.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : user?.email}
            </h1>
            <div style={{ fontSize:13, color:'rgba(255,255,255,0.4)', marginBottom:12 }}>@{user?.username||'user'}</div>
            {/* XP bar */}
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'rgba(255,255,255,0.35)', marginBottom:6 }}>
                <span>Level {user?.level||1}</span><span>{user?.experience?.current||0} / {user?.experience?.nextLevel||100} XP</span>
              </div>
              <div style={{ height:6, borderRadius:3, background:'rgba(255,255,255,0.1)' }}>
                <div style={{ height:'100%', borderRadius:3, width:`${xpPct}%`, background:'linear-gradient(90deg, #5B4FE8, #9B8EFF)', transition:'width 0.8s ease' }} />
              </div>
            </div>
          </div>
        </div>
        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginTop:24, position:'relative', zIndex:1 }}>
          {[['🔥',`${user?.streak?.current||0}d`,'Streak'],['⭐',user?.stars||0,'Stars'],['🏅',user?.badges?.length||0,'Badges'],['👥',user?.friends?.length||0,'Friends']].map(([i,v,l])=>(
            <div key={l} style={{ textAlign:'center', background:'rgba(255,255,255,0.07)', borderRadius:12, padding:'12px 8px' }}>
              <div style={{ fontSize:20, marginBottom:4 }}>{i}</div>
              <div style={{ fontFamily:"'Instrument Serif', serif", fontSize:22, color:'#fff', fontWeight:700, lineHeight:1 }}>{v}</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)', marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:3, background:'rgba(255,255,255,0.04)', padding:4, borderRadius:14, marginBottom:20 }}>
        {TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} style={{ flex:1, padding:'9px 12px', borderRadius:10, fontSize:13, fontWeight:700, border:'none', cursor:'pointer', background:tab===t.k?'#16161F':'transparent', color:tab===t.k?C.text:C.text3, boxShadow:tab===t.k?'0 2px 8px rgba(0,0,0,0.3)':'none', transition:'all 0.15s' }}>{t.l}</button>)}
      </div>

      {tab==='profile' && (
        <Card style={{ padding:'28px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
            <h2 style={{ fontFamily:"'Instrument Serif', serif", fontSize:22, color:C.text }}>Account Details</h2>
            {!editing && <Btn variant="ghost" size="sm" onClick={()=>setEditing(true)}>✏️ Edit</Btn>}
          </div>
          {editing ? (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                {[['First Name','firstName'],['Last Name','lastName']].map(([l,k])=>(
                  <div key={k}>
                    <label style={{ fontSize:12, fontWeight:700, color:C.text3, textTransform:'uppercase', letterSpacing:'0.06em', display:'block', marginBottom:7 }}>{l}</label>
                    <input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} onFocus={()=>setFocused(f=>({...f,[k]:true}))} onBlur={()=>setFocused(f=>({...f,[k]:false}))} style={inp(focused[k])} />
                  </div>
                ))}
              </div>
              <div>
                <label style={{ fontSize:12, fontWeight:700, color:C.text3, textTransform:'uppercase', letterSpacing:'0.06em', display:'block', marginBottom:7 }}>Bio</label>
                <textarea value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="Tell others about yourself..." rows={3} onFocus={()=>setFocused(f=>({...f,bio:true}))} onBlur={()=>setFocused(f=>({...f,bio:false}))} style={{ ...inp(focused.bio), resize:'vertical' }} />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <Btn variant="ghost" onClick={()=>setEditing(false)}>Cancel</Btn>
                <Btn onClick={saveProfile} disabled={saving}>{saving?'Saving...':'Save Changes'}</Btn>
              </div>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
              {[['Email','📧',user?.email||'—'],['Username','🏷️',`@${user?.username||'—'}`],['Bio','📝',user?.bio||'No bio set yet.']].map(([l,i,v])=>(
                <div key={l} style={{ display:'flex', gap:14, padding:'16px 0', borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.05)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{i}</div>
                  <div><div style={{ fontSize:11, fontWeight:700, color:C.text3, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>{l}</div><div style={{ fontSize:15, color:C.text }}>{v}</div></div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab==='badges' && (
        <Card style={{ padding:'28px' }}>
          <h2 style={{ fontFamily:"'Instrument Serif', serif", fontSize:22, color:C.text, marginBottom:20 }}>Your Badges</h2>
          {!user?.badges?.length
            ? <div style={{ textAlign:'center', padding:'60px 40px', color:C.text3 }}>🏅<br/><br/>No badges yet. Build your streak and level up!</div>
            : <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:14, marginBottom:28 }}>
              {user.badges.map((b,i) => { const m = BADGE_META[b.type]||{l:b.type,i:'🏅',d:'',c:'#8B5CF6',bg:'rgba(139,92,246,0.15)'}; return (
                <div key={i} style={{ background:m.bg, border:`1px solid ${m.c}30`, borderRadius:14, padding:'20px 16px', textAlign:'center', animation:`popIn 0.4s ease ${i*0.06}s both` }}>
                  <div style={{ fontSize:36, marginBottom:8 }}>{m.i}</div>
                  <div style={{ fontSize:14, fontWeight:700, color:m.c, marginBottom:4 }}>{m.l}</div>
                  <div style={{ fontSize:12, color:C.text3 }}>{m.d}</div>
                  {b.awardedAt && <div style={{ fontSize:11, color:C.text3, marginTop:8 }}>{new Date(b.awardedAt).toLocaleDateString()}</div>}
                </div>
              ); })}
            </div>
          }
          <div style={{ marginTop:8 }}>
            <div style={{ fontSize:13, fontWeight:700, color:C.text3, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:14 }}>Next to unlock</div>
            {Object.entries(BADGE_META).filter(([t])=>!user?.badges?.some(b=>b.type===t)).slice(0,3).map(([t,m])=>(
              <div key={t} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:`1px solid ${C.border}`, marginBottom:8, opacity:0.6 }}>
                <span style={{ fontSize:28 }}>{m.i}</span>
                <div><div style={{ fontSize:14, fontWeight:600, color:C.text }}>{m.l}</div><div style={{ fontSize:12, color:C.text3 }}>{m.d}</div></div>
                <span style={{ marginLeft:'auto', fontSize:11, color:C.text3, fontWeight:500 }}>🔒 Locked</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab==='notifications' && (
        <Card style={{ padding:'28px' }}>
          <h2 style={{ fontFamily:"'Instrument Serif', serif", fontSize:22, color:C.text, marginBottom:24 }}>Notification Settings</h2>
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {[['enabled','Enable Notifications','Receive reminders and updates'],['email','Email Notifications','Daily reminders via email']].map(([k,l,d])=>(
              <div key={k} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingBottom:20, borderBottom:`1px solid ${C.border}` }}>
                <div><div style={{ fontSize:15, fontWeight:600, color:C.text, marginBottom:4 }}>{l}</div><div style={{ fontSize:13, color:C.text3 }}>{d}</div></div>
                <button onClick={()=>setNotif(n=>({...n,[k]:!n[k]}))} style={{ width:44, height:24, borderRadius:12, border:'none', cursor:'pointer', background:notif[k]?'#5B4FE8':'rgba(255,255,255,0.1)', position:'relative', transition:'background 0.2s', flexShrink:0 }}>
                  <div style={{ width:18, height:18, borderRadius:'50%', background:'#fff', position:'absolute', top:3, left:notif[k]?23:3, transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.3)' }} />
                </button>
              </div>
            ))}
            <div>
              <label style={{ fontSize:12, fontWeight:700, color:C.text3, textTransform:'uppercase', letterSpacing:'0.06em', display:'block', marginBottom:8 }}>Reminder Time</label>
              <input type="time" value={notif.reminderTime||'09:00'} onChange={e=>setNotif(n=>({...n,reminderTime:e.target.value}))} style={{ padding:'11px 14px', borderRadius:10, fontSize:14, color:C.text, background:'#1C1C28', border:`1.5px solid rgba(255,255,255,0.1)`, outline:'none', fontFamily:'inherit' }} />
            </div>
            <Btn onClick={saveNotif} style={{ alignSelf:'flex-start' }}>Save Settings</Btn>
          </div>
        </Card>
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={()=>setToast(null)} />}
      <style>{`@keyframes popIn{0%{opacity:0;transform:scale(0.8)}60%{transform:scale(1.06)}100%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
}
