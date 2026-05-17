import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import toast from 'react-hot-toast';

const InfoRow = ({ label, value }) => (
  <div style={{ display:'flex', padding:'10px 0', borderBottom:'1px solid var(--gray-100)' }}>
    <span style={{ width:160, fontSize:13, color:'var(--gray-500)', fontWeight:500, flexShrink:0 }}>{label}</span>
    <span style={{ fontSize:14, color:'var(--gray-800)', fontWeight:400 }}>{value || '—'}</span>
  </div>
);

export function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeAPI.getOne(id).then(({ data }) => setEmployee(data.employee)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!employee) return <div>Employee not found</div>;

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Profile</h1>
          <p className="page-subtitle">{employee.employeeId}</p>
        </div>
        <div style={{ display:'flex',gap:12 }}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
          <button className="btn btn-primary" onClick={() => navigate(`/employees/${id}/edit`)}>Edit</button>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom:20 }}>
            <div style={{ display:'flex',alignItems:'center',gap:20,marginBottom:24 }}>
              {employee.profilePhoto
                ? <img src={employee.profilePhoto} alt="" className="avatar-xl" style={{ borderRadius:'50%' }} />
                : <div className="avatar-xl" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:700,borderRadius:'50%' }}>{initials(employee.name)}</div>
              }
              <div>
                <h2 style={{ fontSize:22,fontWeight:700 }}>{employee.name}</h2>
                <p style={{ color:'var(--gray-500)',marginTop:4 }}>{employee.designation}</p>
                <span style={{ background:employee.department?.color+'20',color:employee.department?.color,padding:'3px 12px',borderRadius:20,fontSize:12,fontWeight:500,display:'inline-block',marginTop:8 }}>
                  {employee.department?.name}
                </span>
              </div>
            </div>

            <h3 style={{ fontSize:14,fontWeight:600,marginBottom:12,color:'var(--gray-600)' }}>PERSONAL INFO</h3>
            <InfoRow label="Email" value={employee.email} />
            <InfoRow label="Phone" value={employee.phone} />
            <InfoRow label="Gender" value={employee.gender} />
            <InfoRow label="Date of Birth" value={employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString() : null} />
            <InfoRow label="Blood Group" value={employee.bloodGroup} />
          </div>

          <div className="card">
            <h3 style={{ fontSize:14,fontWeight:600,marginBottom:12,color:'var(--gray-600)' }}>ADDRESS</h3>
            <InfoRow label="Street" value={employee.address?.street} />
            <InfoRow label="City" value={employee.address?.city} />
            <InfoRow label="State" value={employee.address?.state} />
            <InfoRow label="Country" value={employee.address?.country} />
            <InfoRow label="ZIP Code" value={employee.address?.zipCode} />
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom:20 }}>
            <h3 style={{ fontSize:14,fontWeight:600,marginBottom:12,color:'var(--gray-600)' }}>EMPLOYMENT DETAILS</h3>
            <InfoRow label="Employee ID" value={employee.employeeId} />
            <InfoRow label="Department" value={employee.department?.name} />
            <InfoRow label="Designation" value={employee.designation} />
            <InfoRow label="Salary" value={`₹${employee.salary?.toLocaleString()}`} />
            <InfoRow label="Joining Date" value={employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString() : null} />
            <InfoRow label="Employment Type" value={employee.employmentType} />
            <InfoRow label="Status" value={employee.status} />
            <InfoRow label="Reporting To" value={employee.reportingTo?.name} />
          </div>

          <div className="card" style={{ marginBottom:20 }}>
            <h3 style={{ fontSize:14,fontWeight:600,marginBottom:12,color:'var(--gray-600)' }}>LEAVE BALANCE</h3>
            {Object.entries(employee.leaveBalance || {}).map(([type, bal]) => (
              <div key={type} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid var(--gray-100)' }}>
                <span style={{ fontSize:14,textTransform:'capitalize' }}>{type} Leave</span>
                <span style={{ background:'var(--primary)',color:'white',padding:'2px 12px',borderRadius:20,fontSize:13,fontWeight:600 }}>{bal} days</span>
              </div>
            ))}
          </div>

          {employee.user && (
            <div className="card">
              <h3 style={{ fontSize:14,fontWeight:600,marginBottom:12,color:'var(--gray-600)' }}>ACCOUNT</h3>
              <InfoRow label="Role" value={employee.user.role} />
              <InfoRow label="Last Login" value={employee.user.lastLogin ? new Date(employee.user.lastLogin).toLocaleString() : 'Never'} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeProfile;
