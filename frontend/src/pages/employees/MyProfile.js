import React, { useEffect, useState } from 'react';
import { employeeAPI, authAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const InfoRow = ({ label, value }) => (
  <div style={{ display:'flex', padding:'10px 0', borderBottom:'1px solid var(--gray-100)' }}>
    <span style={{ width:160, fontSize:13, color:'var(--gray-500)', fontWeight:500, flexShrink:0 }}>{label}</span>
    <span style={{ fontSize:14, color:'var(--gray-800)' }}>{value || '—'}</span>
  </div>
);

export default function MyProfile() {
  const { user } = useAuthStore();
  const [employee, setEmployee] = useState(null);
  const [tab, setTab] = useState('info');
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    employeeAPI.getMyProfile().then(({ data }) => setEmployee(data.employee)).catch(() => {});
  }, []);

  const changePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword:'', newPassword:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
      </div>

      <div className="grid-2">
        <div className="card" style={{ textAlign:'center', padding:32 }}>
          <div className="avatar-xl" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:700,borderRadius:'50%',margin:'0 auto 16px' }}>
            {initials(user?.name)}
          </div>
          <h2 style={{ fontSize:20,fontWeight:700 }}>{user?.name}</h2>
          <p style={{ color:'var(--gray-500)',marginTop:4 }}>{employee?.designation || user?.role}</p>
          <span style={{ background:'var(--primary)',color:'white',padding:'4px 16px',borderRadius:20,fontSize:13,display:'inline-block',marginTop:12,textTransform:'capitalize' }}>{user?.role}</span>
          {employee && (
            <div style={{ marginTop:20, padding:16, background:'var(--gray-50)', borderRadius:10 }}>
              <p style={{ fontSize:13,color:'var(--gray-500)' }}>Employee ID</p>
              <p style={{ fontSize:18,fontWeight:700,color:'var(--primary)' }}>{employee.employeeId}</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="tabs" style={{ marginBottom:20 }}>
            <div className={`tab ${tab==='info'?'active':''}`} onClick={() => setTab('info')}>Personal Info</div>
            <div className={`tab ${tab==='password'?'active':''}`} onClick={() => setTab('password')}>Change Password</div>
          </div>

          {tab === 'info' && employee && (
            <div>
              <InfoRow label="Email" value={employee.email} />
              <InfoRow label="Phone" value={employee.phone} />
              <InfoRow label="Department" value={employee.department?.name} />
              <InfoRow label="Designation" value={employee.designation} />
              <InfoRow label="Joining Date" value={employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString() : null} />
              <InfoRow label="Employment Type" value={employee.employmentType} />
              <InfoRow label="City" value={employee.address?.city} />
            </div>
          )}

          {tab === 'password' && (
            <form onSubmit={changePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" required value={pwForm.currentPassword} onChange={e => setPwForm(f=>({...f, currentPassword:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" required minLength={6} value={pwForm.newPassword} onChange={e => setPwForm(f=>({...f, newPassword:e.target.value}))} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Updating...' : 'Change Password'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
