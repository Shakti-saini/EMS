import React, { useEffect, useState } from 'react';
import { leaveAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

function LeaveModal({ onClose, onSave, myEmp }) {
  const [form, setForm] = useState({ employee: myEmp?._id||'', leaveType:'sick', startDate:'', endDate:'', reason:'', isHalfDay:false });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await leaveAPI.apply(form); toast.success('Leave applied!'); onSave(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header"><h3>Apply for Leave</h3><button className="btn-icon" onClick={onClose}>✕</button></div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Leave Type *</label>
              <select className="form-input form-select" required value={form.leaveType} onChange={e => setForm(f=>({...f,leaveType:e.target.value}))}>
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
                <option value="paid">Paid Leave</option>
                <option value="unpaid">Unpaid Leave</option>
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <input className="form-input" type="date" required value={form.startDate} onChange={e => setForm(f=>({...f,startDate:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">End Date *</label>
                <input className="form-input" type="date" required value={form.endDate} onChange={e => setForm(f=>({...f,endDate:e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label style={{ display:'flex',alignItems:'center',gap:8,cursor:'pointer' }}>
                <input type="checkbox" checked={form.isHalfDay} onChange={e => setForm(f=>({...f,isHalfDay:e.target.checked}))} />
                <span className="form-label" style={{ margin:0 }}>Half Day</span>
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">Reason *</label>
              <textarea className="form-input" required rows={3} value={form.reason} onChange={e => setForm(f=>({...f,reason:e.target.value}))} placeholder="Reason for leave..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply Leave</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const statusBadge = { pending:'badge-warning', approved:'badge-success', rejected:'badge-danger', cancelled:'badge-gray' };

export default function LeavePage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState(null);
  const [myEmp, setMyEmp] = useState(null);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    load();
    if (!isHR) {
      employeeAPI.getMyProfile().then(({ data }) => setMyEmp(data.employee)).catch(() => {});
      leaveAPI.getBalance().then(({ data }) => setBalance(data.balance)).catch(() => {});
    }
  }, [filter]);

  const load = async () => {
    try {
      const { data } = await leaveAPI.getAll({ status: filter, limit:50 });
      setLeaves(data.leaves);
    } catch {} finally { setLoading(false); }
  };

  const handleStatus = async (id, status) => {
    const reason = status === 'rejected' ? prompt('Rejection reason:') : null;
    try {
      await leaveAPI.updateStatus(id, { status, rejectionReason: reason });
      toast.success(`Leave ${status}!`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      {modal && <LeaveModal onClose={() => setModal(false)} onSave={() => { setModal(false); load(); }} myEmp={myEmp} />}
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">{isHR ? 'Manage all leave requests' : 'Your leave requests'}</p>
        </div>
        {!isHR && <button className="btn btn-primary" onClick={() => setModal(true)}>+ Apply Leave</button>}
      </div>

      {/* Balance Cards for Employee */}
      {balance && (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24 }}>
          {Object.entries(balance).map(([type, days]) => (
            <div className="card" key={type} style={{ textAlign:'center' }}>
              <p style={{ fontSize:32,fontWeight:800,color:'var(--primary)' }}>{days}</p>
              <p style={{ fontSize:13,color:'var(--gray-500)',textTransform:'capitalize' }}>{type} Leave</p>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Leave Requests</h3>
          <select className="form-input form-select" style={{ width:140 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {isHR && <th>Employee</th>}
                  <th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th>
                  {isHR && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign:'center',padding:40,color:'var(--gray-400)' }}>No leave requests</td></tr>
                ) : leaves.map(l => (
                  <tr key={l._id}>
                    {isHR && <td><strong>{l.employee?.name}</strong><div style={{ fontSize:12,color:'var(--gray-400)' }}>{l.employee?.employeeId}</div></td>}
                    <td><span className="badge badge-info" style={{ textTransform:'capitalize' }}>{l.leaveType}</span></td>
                    <td>{new Date(l.startDate).toLocaleDateString()}</td>
                    <td>{new Date(l.endDate).toLocaleDateString()}</td>
                    <td>{l.totalDays} day{l.totalDays !== 1 ? 's' : ''}</td>
                    <td style={{ maxWidth:200 }}><p style={{ overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:13 }}>{l.reason}</p></td>
                    <td><span className={`badge ${statusBadge[l.status]}`}>{l.status}</span></td>
                    {isHR && l.status === 'pending' && (
                      <td>
                        <div style={{ display:'flex',gap:8 }}>
                          <button className="btn btn-sm btn-success" onClick={() => handleStatus(l._id, 'approved')}>✓ Approve</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleStatus(l._id, 'rejected')}>✗ Reject</button>
                        </div>
                      </td>
                    )}
                    {isHR && l.status !== 'pending' && <td>—</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
