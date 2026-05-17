import React, { useEffect, useState } from 'react';
import { taskAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const priorityColors = { low:'badge-success', medium:'badge-info', high:'badge-warning', urgent:'badge-danger' };
const statusColors = { pending:'badge-gray', 'in-progress':'badge-info', review:'badge-warning', completed:'badge-success', cancelled:'badge-danger' };

function TaskModal({ task, employees, onClose, onSave, userId }) {
  const [form, setForm] = useState(task || { title:'', description:'', assignedTo:[], priority:'medium', status:'pending', deadline:'' });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (task?._id) { await taskAPI.update(task._id, form); toast.success('Task updated!'); }
      else { await taskAPI.create(form); toast.success('Task created!'); }
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header"><h3>{task?._id ? 'Edit Task' : 'Create Task'}</h3><button className="btn-icon" onClick={onClose}>✕</button></div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group"><label className="form-label">Title *</label><input className="form-input" required value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description||''} onChange={e => setForm(f=>({...f,description:e.target.value}))} /></div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input form-select" value={form.priority} onChange={e => setForm(f=>({...f,priority:e.target.value}))}>
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input form-select" value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
                  <option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="review">Review</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Deadline</label><input className="form-input" type="date" value={form.deadline?.split('T')[0]||''} onChange={e => setForm(f=>({...f,deadline:e.target.value}))} /></div>
            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select className="form-input form-select" multiple style={{ height:100 }} value={form.assignedTo} onChange={e => setForm(f=>({...f,assignedTo:Array.from(e.target.selectedOptions,o=>o.value)}))}>
                {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
              </select>
              <p style={{ fontSize:12,color:'var(--gray-400)',marginTop:4 }}>Hold Ctrl/Cmd to select multiple</p>
            </div>
            <div className="form-group">
              <label className="form-label">Progress ({form.progress||0}%)</label>
              <input type="range" min={0} max={100} value={form.progress||0} onChange={e => setForm(f=>({...f,progress:+e.target.value}))} style={{ width:'100%' }} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Task</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TaskPage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { load(); }, [filter]);
  useEffect(() => { employeeAPI.getAll({ limit:200 }).then(({data}) => setEmployees(data.employees)); }, []);

  const load = async () => {
    try { const {data} = await taskAPI.getAll({ status:filter, limit:50 }); setTasks(data.tasks); } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete task?')) return;
    try { await taskAPI.delete(id); toast.success('Deleted!'); load(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      {modal && <TaskModal task={modal === 'new' ? null : modal} employees={employees} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} userId={user?.id} />}
      <div className="page-header">
        <div><h1 className="page-title">Tasks</h1><p className="page-subtitle">{tasks.length} tasks</p></div>
        <div style={{ display:'flex',gap:12 }}>
          <select className="form-input form-select" style={{ width:140 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Status</option><option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="completed">Completed</option>
          </select>
          <button className="btn btn-primary" onClick={() => setModal('new')}>+ New Task</button>
        </div>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:20 }}>
        {loading ? <div className="loading-screen"><div className="spinner"/></div> :
        tasks.length === 0 ? <div className="empty-state"><div className="empty-state-icon">✅</div><h3>No tasks found</h3></div> :
        tasks.map(task => (
          <div className="card" key={task._id} style={{ borderLeft:`4px solid ${task.priority==='urgent'?'var(--danger)':task.priority==='high'?'var(--warning)':task.priority==='medium'?'var(--primary)':'var(--success)'}` }}>
            <div style={{ display:'flex',justifyContent:'space-between',marginBottom:10 }}>
              <span className={`badge ${priorityColors[task.priority]}`}>{task.priority}</span>
              <span className={`badge ${statusColors[task.status]}`}>{task.status}</span>
            </div>
            <h3 style={{ fontSize:15,fontWeight:600,marginBottom:6 }}>{task.title}</h3>
            <p style={{ fontSize:13,color:'var(--gray-400)',marginBottom:12,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{task.description}</p>
            {task.deadline && <p style={{ fontSize:12,color:'var(--gray-500)',marginBottom:8 }}>📅 Deadline: {new Date(task.deadline).toLocaleDateString()}</p>}
            <div style={{ marginBottom:12 }}>
              <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:4 }}>
                <span>Progress</span><span>{task.progress||0}%</span>
              </div>
              <div style={{ height:6,background:'var(--gray-100)',borderRadius:3 }}>
                <div style={{ width:`${task.progress||0}%`,height:'100%',background:'var(--primary)',borderRadius:3,transition:'width 0.3s' }} />
              </div>
            </div>
            {task.assignedTo?.length > 0 && (
              <div style={{ display:'flex',gap:4,marginBottom:12 }}>
                {task.assignedTo.map(emp => (
                  <div key={emp._id} className="avatar avatar-sm" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,borderRadius:'50%' }}>
                    {emp.name?.charAt(0)}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display:'flex',gap:8 }}>
              <button className="btn btn-sm btn-secondary" style={{ flex:1 }} onClick={() => setModal(task)}>Edit</button>
              {isHR && <button className="btn btn-sm btn-danger" onClick={() => handleDelete(task._id)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
