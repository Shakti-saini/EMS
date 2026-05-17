import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employeeAPI, departmentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const statusBadge = (s) => ({ active: 'badge-success', inactive: 'badge-warning', terminated: 'badge-danger' }[s] || 'badge-gray');

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  useEffect(() => { loadEmployees(); }, [search, dept, status, page]);
  useEffect(() => { loadDepts(); }, []);

  const loadEmployees = async () => {
    try {
      const { data } = await employeeAPI.getAll({ search, department: dept, status, page, limit: 10 });
      setEmployees(data.employees);
      setTotal(data.total);
    } catch {} finally { setLoading(false); }
  };

  const loadDepts = async () => {
    try { const { data } = await departmentAPI.getAll(); setDepartments(data.departments); } catch {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try { await employeeAPI.delete(id); toast.success('Employee deleted'); loadEmployees(); } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{total} total employees</p>
        </div>
        <Link to="/employees/new" className="btn btn-primary">+ Add Employee</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <span>🔍</span>
            <input placeholder="Search by name, email, ID..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-input form-select" style={{ width: 180 }} value={dept} onChange={e => { setDept(e.target.value); setPage(1); }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 140 }} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-screen"><div className="spinner"></div></div> : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th><th>ID</th><th>Department</th><th>Designation</th><th>Salary</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign:'center',padding:40,color:'var(--gray-400)' }}>No employees found</td></tr>
                  ) : employees.map(emp => (
                    <tr key={emp._id}>
                      <td>
                        <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                          {emp.profilePhoto ? <img src={emp.profilePhoto} alt="" className="avatar" /> : <div className="avatar">{initials(emp.name)}</div>}
                          <div>
                            <p style={{ fontWeight:500 }}>{emp.name}</p>
                            <p style={{ fontSize:12,color:'var(--gray-400)' }}>{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><code style={{ background:'var(--gray-100)',padding:'2px 8px',borderRadius:4,fontSize:12 }}>{emp.employeeId}</code></td>
                      <td><span style={{ background: emp.department?.color+'20',color:emp.department?.color,padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500 }}>{emp.department?.name}</span></td>
                      <td>{emp.designation}</td>
                      <td>₹{emp.salary?.toLocaleString()}</td>
                      <td><span className={`badge ${statusBadge(emp.status)}`}>{emp.status}</span></td>
                      <td>
                        <div style={{ display:'flex',gap:8 }}>
                          <button onClick={() => navigate(`/employees/${emp._id}`)} className="btn btn-sm btn-secondary">View</button>
                          <button onClick={() => navigate(`/employees/${emp._id}/edit`)} className="btn btn-sm btn-primary">Edit</button>
                          <button onClick={() => handleDelete(emp._id)} className="btn btn-sm btn-danger">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {total > 10 && (
              <div className="pagination">
                {Array.from({ length: Math.ceil(total/10) }, (_, i) => (
                  <button key={i+1} className={`page-btn ${page===i+1?'active':''}`} onClick={() => setPage(i+1)}>{i+1}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
