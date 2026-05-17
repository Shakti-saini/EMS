import React, { useEffect, useState } from 'react';
import { departmentAPI, employeeAPI } from '../../services/api';
import toast from 'react-hot-toast';

function DeptModal({ dept, onClose, onSave, employees }) {
  const [form, setForm] = useState(dept || { name:'', description:'', color:'#4F46E5', head:'' });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (dept?._id) { await departmentAPI.update(dept._id, form); toast.success('Department updated!'); }
      else { await departmentAPI.create(form); toast.success('Department created!'); }
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{dept?._id ? 'Edit Department' : 'Add Department'}</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Department Name *</label>
              <input className="form-input" required value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Development" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="Department description..." />
            </div>
            <div className="form-group">
              <label className="form-label">Department Head</label>
              <select className="form-input form-select" value={form.head || ''} onChange={e => setForm(f=>({...f,head:e.target.value}))}>
                <option value="">Select Head</option>
                {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Color</label>
              <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                <input type="color" value={form.color} onChange={e => setForm(f=>({...f,color:e.target.value}))} style={{ width:48,height:36,borderRadius:8,border:'1.5px solid var(--gray-200)',cursor:'pointer' }} />
                <span style={{ fontSize:13,color:'var(--gray-500)' }}>{form.color}</span>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DepartmentList() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);
  const load = async () => {
    const [d, e] = await Promise.all([departmentAPI.getAll(), employeeAPI.getAll({ limit:200 })]);
    setDepartments(d.data.departments); setEmployees(e.data.employees); setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try { await departmentAPI.delete(id); toast.success('Deleted!'); load(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      {modal && <DeptModal dept={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} employees={employees} />}
      <div className="page-header">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{departments.length} departments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('new')}>+ Add Department</button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:20 }}>
        {departments.map(dept => (
          <div className="card" key={dept._id} style={{ borderTop:`4px solid ${dept.color}` }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16 }}>
              <div style={{ width:48,height:48,borderRadius:12,background:dept.color+'20',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22 }}>🏢</div>
              <div style={{ display:'flex',gap:8 }}>
                <button className="btn btn-sm btn-secondary" onClick={() => setModal(dept)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(dept._id)}>Delete</button>
              </div>
            </div>
            <h3 style={{ fontSize:18,fontWeight:700,marginBottom:4 }}>{dept.name}</h3>
            <p style={{ fontSize:13,color:'var(--gray-400)',marginBottom:16 }}>{dept.description || 'No description'}</p>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
              <div>
                <p style={{ fontSize:24,fontWeight:800,color:dept.color }}>{dept.employeeCount || 0}</p>
                <p style={{ fontSize:12,color:'var(--gray-400)' }}>Employees</p>
              </div>
              {dept.head && (
                <div style={{ textAlign:'right' }}>
                  <p style={{ fontSize:12,color:'var(--gray-400)' }}>Head</p>
                  <p style={{ fontSize:13,fontWeight:500 }}>{dept.head?.name}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
