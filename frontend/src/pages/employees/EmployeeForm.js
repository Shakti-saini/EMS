import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeeAPI, departmentAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    name:'', email:'', phone:'', department:'', designation:'', salary:'',
    joiningDate:'', gender:'', employmentType:'full-time', status:'active',
    address:{ street:'', city:'', state:'', country:'India', zipCode:'' },
    createUser: true, password:'', role:'employee'
  });

  useEffect(() => {
    departmentAPI.getAll().then(({ data }) => setDepartments(data.departments));
    if (isEdit) {
      employeeAPI.getOne(id).then(({ data }) => {
        const e = data.employee;
        setForm({ ...e, joiningDate: e.joiningDate?.split('T')[0] || '', createUser: false, password:'', role: e.user?.role || 'employee' });
      });
    }
  }, [id]);

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const setAddr = (field, val) => setForm(f => ({ ...f, address: { ...f.address, [field]: val } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await employeeAPI.update(id, form);
        toast.success('Employee updated!');
      } else {
        await employeeAPI.create(form);
        toast.success('Employee created!');
      }
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update employee information' : 'Fill in the details to add a new employee'}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/employees')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Personal Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="john@company.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-input" required value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9876543210" />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-input form-select" value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input className="form-input" type="date" value={form.dateOfBirth?.split('T')[0] || ''} onChange={e => set('dateOfBirth', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select className="form-input form-select" value={form.bloodGroup || ''} onChange={e => set('bloodGroup', e.target.value)}>
                <option value="">Select</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Employment Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Department *</label>
              <select className="form-input form-select" required value={form.department?._id || form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Designation *</label>
              <input className="form-input" required value={form.designation} onChange={e => set('designation', e.target.value)} placeholder="Software Engineer" />
            </div>
            <div className="form-group">
              <label className="form-label">Salary (₹) *</label>
              <input className="form-input" type="number" required value={form.salary} onChange={e => set('salary', e.target.value)} placeholder="50000" />
            </div>
            <div className="form-group">
              <label className="form-label">Joining Date *</label>
              <input className="form-input" type="date" required value={form.joiningDate} onChange={e => set('joiningDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Employment Type</label>
              <select className="form-input form-select" value={form.employmentType} onChange={e => set('employmentType', e.target.value)}>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="intern">Intern</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Address</h3>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Street</label>
              <input className="form-input" value={form.address?.street || ''} onChange={e => setAddr('street', e.target.value)} placeholder="123 Main Street" />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.address?.city || ''} onChange={e => setAddr('city', e.target.value)} placeholder="Mumbai" />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" value={form.address?.state || ''} onChange={e => setAddr('state', e.target.value)} placeholder="Maharashtra" />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input className="form-input" value={form.address?.country || ''} onChange={e => setAddr('country', e.target.value)} placeholder="India" />
            </div>
            <div className="form-group">
              <label className="form-label">ZIP Code</label>
              <input className="form-input" value={form.address?.zipCode || ''} onChange={e => setAddr('zipCode', e.target.value)} placeholder="400001" />
            </div>
          </div>
        </div>

        {!isEdit && (
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 className="card-title" style={{ marginBottom: 20 }}>Account Setup</h3>
            <div className="form-group">
              <label style={{ display:'flex',alignItems:'center',gap:10,cursor:'pointer' }}>
                <input type="checkbox" checked={form.createUser} onChange={e => set('createUser', e.target.checked)} />
                <span className="form-label" style={{ margin:0 }}>Create login account for this employee</span>
              </label>
            </div>
            {form.createUser && (
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 6 characters (default: Employee@123)" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-input form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                    <option value="employee">Employee</option>
                    <option value="hr">HR</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display:'flex',gap:12,justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/employees')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
}
