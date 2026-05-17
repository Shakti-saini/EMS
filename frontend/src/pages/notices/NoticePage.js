// NoticePage
import React, { useEffect, useState } from 'react';
import { noticeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export function NoticePage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [notices, setNotices] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title:'', content:'', type:'general', targetAudience:'all', isPinned:false });

  useEffect(() => { noticeAPI.getAll().then(({data}) => setNotices(data.notices)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await noticeAPI.create(form); toast.success('Notice posted!'); setModal(false); noticeAPI.getAll().then(({data}) => setNotices(data.notices)); } catch (err) { toast.error('Failed'); }
  };
  const handleDelete = async (id) => {
    try { await noticeAPI.delete(id); toast.success('Deleted!'); setNotices(prev => prev.filter(n => n._id !== id)); } catch { toast.error('Failed'); }
  };

  const typeColors = { general:'#4F46E5', holiday:'#10B981', event:'#F59E0B', policy:'#0EA5E9', urgent:'#EF4444' };

  return (
    <div>
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Post Notice</h3><button className="btn-icon" onClick={() => setModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Title *</label><input className="form-input" required value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Content *</label><textarea className="form-input" required rows={4} value={form.content} onChange={e => setForm(f=>({...f,content:e.target.value}))} /></div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-input form-select" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                      <option value="general">General</option><option value="holiday">Holiday</option><option value="event">Event</option><option value="policy">Policy</option><option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target</label>
                    <select className="form-input form-select" value={form.targetAudience} onChange={e => setForm(f=>({...f,targetAudience:e.target.value}))}>
                      <option value="all">All</option><option value="admin">Admin</option><option value="hr">HR</option><option value="employee">Employee</option>
                    </select>
                  </div>
                </div>
                <label style={{ display:'flex',alignItems:'center',gap:8,cursor:'pointer' }}><input type="checkbox" checked={form.isPinned} onChange={e => setForm(f=>({...f,isPinned:e.target.checked}))} /><span>Pin this notice</span></label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="page-header">
        <div><h1 className="page-title">Notice Board</h1></div>
        {isHR && <button className="btn btn-primary" onClick={() => setModal(true)}>+ Post Notice</button>}
      </div>
      <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
        {notices.map(n => (
          <div className="card" key={n._id} style={{ borderLeft:`4px solid ${typeColors[n.type]||'#4F46E5'}` }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start' }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex',gap:10,alignItems:'center',marginBottom:8 }}>
                  {n.isPinned && <span style={{ fontSize:12,background:'#FEF3C7',color:'#92400E',padding:'2px 8px',borderRadius:20 }}>📌 Pinned</span>}
                  <span style={{ fontSize:12,background:typeColors[n.type]+'20',color:typeColors[n.type],padding:'2px 10px',borderRadius:20,textTransform:'capitalize' }}>{n.type}</span>
                  <span style={{ fontSize:12,color:'var(--gray-400)' }}>{new Date(n.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 style={{ fontSize:16,fontWeight:700,marginBottom:6 }}>{n.title}</h3>
                <p style={{ fontSize:14,color:'var(--gray-600)',lineHeight:1.6 }}>{n.content}</p>
                <p style={{ fontSize:12,color:'var(--gray-400)',marginTop:8 }}>Posted by {n.postedBy?.name}</p>
              </div>
              {isHR && <button className="btn-icon" onClick={() => handleDelete(n._id)}>🗑️</button>}
            </div>
          </div>
        ))}
        {notices.length === 0 && <div className="empty-state"><div className="empty-state-icon">📢</div><h3>No notices posted</h3></div>}
      </div>
    </div>
  );
}

export default NoticePage;
