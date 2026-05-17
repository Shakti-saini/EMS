import React, { useEffect, useState, useRef } from 'react';
import { chatAPI, authAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user } = useAuthStore();
  const [chats, setChats] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const msgEnd = useRef();

  useEffect(() => {
    chatAPI.getChats().then(({data}) => setChats(data.chats));
    authAPI.getUsers().then(({data}) => setUsers(data.users));
  }, []);

  useEffect(() => {
    if (activeChat) chatAPI.getMessages(activeChat._id).then(({data}) => setMessages(data.messages));
  }, [activeChat]);

  useEffect(() => { msgEnd.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const startChat = async (participantId) => {
    try {
      const {data} = await chatAPI.createChat({ participantId });
      setActiveChat(data.chat);
      chatAPI.getChats().then(({data}) => setChats(data.chats));
    } catch { toast.error('Failed'); }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeChat) return;
    try {
      const {data} = await chatAPI.sendMessage(activeChat._id, { content: text });
      setMessages(prev => [...prev, data.message]);
      setText('');
    } catch { toast.error('Failed to send'); }
  };

  const otherParticipant = (chat) => chat.participants?.find(p => p._id !== user?.id);
  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div>
      <div className="page-header"><h1 className="page-title">Chat</h1></div>
      <div style={{ display:'flex',gap:20,height:'calc(100vh - 200px)' }}>
        {/* Sidebar */}
        <div className="card" style={{ width:280,flexShrink:0,display:'flex',flexDirection:'column',padding:0,overflow:'hidden' }}>
          <div style={{ padding:16,borderBottom:'1px solid var(--gray-200)' }}>
            <h3 style={{ fontWeight:600,marginBottom:12 }}>Start New Chat</h3>
            <div style={{ maxHeight:150,overflowY:'auto' }}>
              {users.filter(u => u._id !== user?.id).map(u => (
                <div key={u._id} onClick={() => startChat(u._id)} style={{ display:'flex',alignItems:'center',gap:10,padding:'8px 4px',cursor:'pointer',borderRadius:8,transition:'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--gray-50)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                  <div className="avatar avatar-sm" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,borderRadius:'50%',fontSize:11 }}>{initials(u.name)}</div>
                  <span style={{ fontSize:13 }}>{u.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex:1,overflowY:'auto',padding:8 }}>
            <p style={{ fontSize:11,fontWeight:600,color:'var(--gray-400)',padding:'8px 8px',textTransform:'uppercase',letterSpacing:1 }}>Recent Chats</p>
            {chats.map(chat => {
              const other = otherParticipant(chat);
              return (
                <div key={chat._id} onClick={() => setActiveChat(chat)}
                  style={{ display:'flex',alignItems:'center',gap:10,padding:'10px 8px',borderRadius:10,cursor:'pointer',background:activeChat?._id===chat._id?'var(--primary)':'transparent',color:activeChat?._id===chat._id?'white':'inherit',transition:'all 0.2s' }}>
                  <div className="avatar avatar-sm" style={{ background:activeChat?._id===chat._id?'rgba(255,255,255,0.3)':'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,borderRadius:'50%',fontSize:11 }}>{initials(other?.name)}</div>
                  <div style={{ overflow:'hidden' }}>
                    <p style={{ fontWeight:500,fontSize:13 }}>{other?.name}</p>
                    <p style={{ fontSize:11,opacity:0.7,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{chat.lastMessage?.content||'No messages yet'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Window */}
        <div className="card" style={{ flex:1,display:'flex',flexDirection:'column',padding:0,overflow:'hidden' }}>
          {!activeChat ? (
            <div style={{ flex:1,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:12 }}>
              <span style={{ fontSize:48 }}>💬</span>
              <h3 style={{ color:'var(--gray-500)' }}>Select a chat or start a new conversation</h3>
            </div>
          ) : (
            <>
              <div style={{ padding:'16px 20px',borderBottom:'1px solid var(--gray-200)',display:'flex',alignItems:'center',gap:12 }}>
                <div className="avatar" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,borderRadius:'50%' }}>
                  {initials(otherParticipant(activeChat)?.name)}
                </div>
                <div>
                  <p style={{ fontWeight:600 }}>{otherParticipant(activeChat)?.name}</p>
                  <p style={{ fontSize:12,color:'var(--success)' }}>● Online</p>
                </div>
              </div>
              <div style={{ flex:1,overflowY:'auto',padding:20,display:'flex',flexDirection:'column',gap:12 }}>
                {messages.map(msg => {
                  const isMe = msg.sender?._id === user?.id || msg.sender === user?.id;
                  return (
                    <div key={msg._id} style={{ display:'flex',justifyContent:isMe?'flex-end':'flex-start' }}>
                      <div style={{ maxWidth:'70%',background:isMe?'var(--primary)':'var(--gray-100)',color:isMe?'white':'var(--gray-800)',padding:'10px 14px',borderRadius:isMe?'16px 16px 4px 16px':'16px 16px 16px 4px',fontSize:14 }}>
                        <p>{msg.content}</p>
                        <p style={{ fontSize:10,opacity:0.7,marginTop:4,textAlign:isMe?'right':'left' }}>{new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit',minute:'2-digit' })}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={msgEnd} />
              </div>
              <form onSubmit={sendMessage} style={{ padding:'12px 16px',borderTop:'1px solid var(--gray-200)',display:'flex',gap:12 }}>
                <input className="form-input" style={{ flex:1 }} placeholder="Type a message..." value={text} onChange={e => setText(e.target.value)} />
                <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Send</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
