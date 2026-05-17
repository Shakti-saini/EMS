import React, { useState, useEffect, useRef } from 'react';
import useAuthStore from '../../store/authStore';
import { notificationAPI } from '../../services/api';
import { Link } from 'react-router-dom';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationAPI.getAll();
      setNotifications(data.notifications || []);
      setUnread(data.unread || 0);
    } catch {}
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setUnread(0);
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={onMenuClick} style={{ display: 'none' }}>☰</button>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--gray-800)' }}>
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h2>
          <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>
            {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button className="btn-icon" onClick={() => { setShowNotifs(!showNotifs); setShowProfile(false); }} style={{ position: 'relative' }}>
            🔔
            {unread > 0 && (
              <span style={{ position:'absolute',top:2,right:2,background:'var(--danger)',color:'white',fontSize:10,width:16,height:16,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700 }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {showNotifs && (
            <div style={{ position:'absolute',right:0,top:'calc(100% + 8px)',background:'white',borderRadius:12,boxShadow:'var(--shadow-lg)',width:340,zIndex:200,border:'1px solid var(--gray-200)' }}>
              <div style={{ padding:'14px 16px',borderBottom:'1px solid var(--gray-100)',display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                <span style={{ fontWeight:600,fontSize:14 }}>Notifications</span>
                {unread > 0 && <button onClick={markAllRead} style={{ fontSize:12,color:'var(--primary)',background:'none',border:'none',cursor:'pointer' }}>Mark all read</button>}
              </div>
              <div style={{ maxHeight:320,overflowY:'auto' }}>
                {notifications.length === 0 ? (
                  <p style={{ textAlign:'center',padding:'24px',color:'var(--gray-400)',fontSize:14 }}>No notifications</p>
                ) : notifications.slice(0,10).map(n => (
                  <div key={n._id} style={{ padding:'12px 16px',borderBottom:'1px solid var(--gray-50)',background:n.isRead?'white':'#EEF2FF',cursor:'pointer' }}>
                    <p style={{ fontSize:13,fontWeight:n.isRead?400:600 }}>{n.title}</p>
                    <p style={{ fontSize:12,color:'var(--gray-500)',marginTop:2 }}>{n.message}</p>
                    <p style={{ fontSize:11,color:'var(--gray-400)',marginTop:4 }}>{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => { setShowProfile(!showProfile); setShowNotifs(false); }} style={{ display:'flex',alignItems:'center',gap:10,background:'none',border:'none',cursor:'pointer',padding:'4px 8px',borderRadius:8 }}>
            <div className="avatar" style={{ background:'var(--primary)' }}>{initials(user?.name)}</div>
            <div style={{ textAlign:'left' }}>
              <p style={{ fontSize:14,fontWeight:600,color:'var(--gray-800)' }}>{user?.name}</p>
              <p style={{ fontSize:12,color:'var(--gray-400)',textTransform:'capitalize' }}>{user?.role}</p>
            </div>
            <span style={{ color:'var(--gray-400)',fontSize:12 }}>▾</span>
          </button>
          {showProfile && (
            <div style={{ position:'absolute',right:0,top:'calc(100% + 8px)',background:'white',borderRadius:12,boxShadow:'var(--shadow-lg)',width:180,zIndex:200,border:'1px solid var(--gray-200)',padding:8 }}>
              <Link to="/profile" onClick={() => setShowProfile(false)} style={{ display:'block',padding:'10px 12px',borderRadius:8,fontSize:14,color:'var(--gray-700)',fontWeight:500 }}>
                👤 My Profile
              </Link>
              <button onClick={logout} style={{ display:'block',width:'100%',padding:'10px 12px',borderRadius:8,fontSize:14,color:'var(--danger)',fontWeight:500,background:'none',border:'none',textAlign:'left',cursor:'pointer' }}>
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
