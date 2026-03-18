// ══ Social.jsx ════════════════════════════════════════════════════════════════
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import { C, Card, Btn, Loading, Toast, PageHeader, EmptyState } from '../components/ui.jsx';

const TYPE_BG = { streak_milestone:'rgba(230,144,10,0.1)', badge_earned:'rgba(139,92,246,0.1)', level_up:'rgba(91,79,232,0.1)', habit_complete:'rgba(14,168,125,0.1)', custom:'rgba(255,255,255,0.04)' };
const TYPE_BORDER = { streak_milestone:'rgba(230,144,10,0.2)', badge_earned:'rgba(139,92,246,0.2)', level_up:'rgba(91,79,232,0.2)', habit_complete:'rgba(14,168,125,0.2)', custom:'rgba(255,255,255,0.06)' };
const TYPE_ICON = { streak_milestone:'🔥', badge_earned:'🏅', level_up:'⚡', habit_complete:'✅', custom:'💬' };

function PostCard({ post, myId, onLike, onComment, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const bg = TYPE_BG[post.type]||TYPE_BG.custom, border = TYPE_BORDER[post.type]||TYPE_BORDER.custom;
  const liked = post.likes?.includes(myId);
  const age = (() => { const d = (Date.now()-new Date(post.createdAt))/1000; if(d<60)return'just now'; if(d<3600)return`${Math.floor(d/60)}m ago`; if(d<86400)return`${Math.floor(d/3600)}h ago`; return`${Math.floor(d/86400)}d ago`; })();

  const send = async () => { if(!comment.trim())return; await onComment(post._id, comment); setComment(''); };

  return (
    <div style={{ background:bg, border:`1px solid ${border}`, borderRadius:18, padding:'20px', marginBottom:14, animation:'fadeUp 0.35s ease both' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
        <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#5B4FE8,#9B8EFF)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:800, color:'#fff', flexShrink:0 }}>
          {(post.user?.firstName?.[0]||'?').toUpperCase()}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:700, color:C.text }}>{post.user?.firstName?`${post.user.firstName} ${post.user.lastName||''}`.trim():post.user?.username}</div>
          <div style={{ fontSize:12, color:C.text3, display:'flex', alignItems:'center', gap:6 }}><span style={{ fontSize:14 }}>{TYPE_ICON[post.type]||'💬'}</span>{age}</div>
        </div>
        {post.user?._id===myId && <button onClick={()=>onDelete(post._id)} style={{ background:'none', border:'none', cursor:'pointer', color:C.text3, fontSize:16, transition:'color 0.15s' }} onMouseEnter={e=>e.currentTarget.style.color='#E84F3D'} onMouseLeave={e=>e.currentTarget.style.color=C.text3}>🗑️</button>}
      </div>
      <p style={{ fontSize:15, lineHeight:1.65, color:'rgba(255,255,255,0.8)', marginBottom:14 }}>{post.content}</p>
      <div style={{ display:'flex', gap:16, paddingTop:12, borderTop:`1px solid ${border}` }}>
        <button onClick={()=>onLike(post._id)} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:liked?'#E84F3D':C.text3, fontSize:13, fontWeight:600, transition:'color 0.15s' }}>
          {liked?'❤️':'🤍'} {post.likes?.length||0}
        </button>
        <button onClick={()=>setShowComments(s=>!s)} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:C.text3, fontSize:13, fontWeight:600 }}>
          💬 {post.comments?.length||0}
        </button>
      </div>
      {showComments && (
        <div style={{ marginTop:14, paddingTop:14, borderTop:`1px solid ${border}` }}>
          {post.comments?.map((c,i)=>(
            <div key={i} style={{ display:'flex', gap:8, marginBottom:10 }}>
              <div style={{ width:28, height:28, borderRadius:'50%', background:'rgba(91,79,232,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#9B8EFF', flexShrink:0 }}>{(c.user?.firstName?.[0]||'?').toUpperCase()}</div>
              <div style={{ flex:1, background:'rgba(255,255,255,0.05)', borderRadius:10, padding:'8px 12px' }}>
                <span style={{ fontSize:12, fontWeight:700, color:C.text2 }}>{c.user?.firstName||c.user?.username}</span>
                <span style={{ fontSize:13, color:C.text3, marginLeft:8 }}>{c.content}</span>
              </div>
            </div>
          ))}
          <div style={{ display:'flex', gap:8, marginTop:10 }}>
            <input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Write a comment..." onKeyDown={e=>e.key==='Enter'&&send()} style={{ flex:1, padding:'8px 14px', borderRadius:20, border:`1px solid ${C.border}`, background:'rgba(255,255,255,0.05)', fontSize:13, color:C.text, outline:'none', fontFamily:'inherit' }} />
            <button onClick={send} style={{ width:36, height:36, borderRadius:'50%', background:'#5B4FE8', color:'#fff', border:'none', cursor:'pointer', fontSize:16 }}>→</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Social() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [newPost, setNewPost] = useState('');
  const [posting, setPosting] = useState(false);
  const [toast, setToast] = useState(null);
  const token = localStorage.getItem('habitflow_token');
  const headers = { 'Content-Type':'application/json', Authorization:`Bearer ${token}` };

  const load = async () => { try { const r = await fetch('/api/social/feed',{headers}); setPosts(await r.json()||[]); } catch(e){console.error(e)} finally{setLoading(false);} };
  useEffect(()=>{load();},[]);

  const handlePost = async () => { if(!newPost.trim())return; setPosting(true); try { await fetch('/api/social/posts',{method:'POST',headers,body:JSON.stringify({content:newPost,type:'custom'})}); setNewPost(''); setShowCompose(false); setToast({msg:'Posted! 🎉',type:'success'}); load(); } finally{setPosting(false);} };
  const handleLike = async id => { await fetch(`/api/social/posts/${id}/like`,{method:'POST',headers}); load(); };
  const handleComment = async (id, content) => { await fetch(`/api/social/posts/${id}/comments`,{method:'POST',headers,body:JSON.stringify({content})}); load(); };
  const handleDelete = async id => { await fetch(`/api/social/posts/${id}`,{method:'DELETE',headers}); setPosts(p=>p.filter(x=>x._id!==id)); setToast({msg:'Deleted'}); };

  if (loading) return <Loading />;
  return (
    <div style={{ maxWidth:640, margin:'0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <h1 style={{ fontFamily:"'Instrument Serif', serif", fontSize:32, color:C.text, letterSpacing:'-0.02em', marginBottom:4 }}>Social Feed</h1>
          <p style={{ fontSize:15, color:C.text3 }}>🌍 Posts from you and your friends</p>
        </div>
        <Btn onClick={()=>setShowCompose(s=>!s)}>✦ Share</Btn>
      </div>

      {showCompose && (
        <Card style={{ padding:'20px', marginBottom:20 }}>
          <textarea value={newPost} onChange={e=>setNewPost(e.target.value)} placeholder="What milestone did you hit? What are you proud of today? 💪" rows={3} style={{ width:'100%', padding:'12px 14px', borderRadius:10, border:`1.5px solid ${C.border}`, background:'#1C1C28', fontSize:15, color:C.text, outline:'none', resize:'vertical', fontFamily:'inherit', marginBottom:12 }} onFocus={e=>e.target.style.borderColor='#5B4FE8'} onBlur={e=>e.target.style.borderColor=C.border} />
          <div style={{ display:'flex', justifyContent:'flex-end', gap:10 }}>
            <Btn variant="ghost" size="sm" onClick={()=>setShowCompose(false)}>Cancel</Btn>
            <Btn size="sm" disabled={posting||!newPost.trim()} onClick={handlePost}>{posting?'Posting...':'Post'}</Btn>
          </div>
        </Card>
      )}

      {posts.length===0 ? <EmptyState icon="🌍" title="Nothing in the feed yet" desc="Add friends in Community and start sharing. Achievements auto-share when you hit milestones!" /> : posts.map(p=><PostCard key={p._id} post={p} myId={user?._id} onLike={handleLike} onComment={handleComment} onDelete={handleDelete}/>)}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={()=>setToast(null)}/>}
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
export default Social;
