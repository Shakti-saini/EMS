// PayrollPage
import React, { useEffect, useState } from 'react';
import { payrollAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export function PayrollPage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth()+1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [showModal, setShowModal] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employeeId:'', month, year, bonus:0, overtime:0 });

  useEffect(() => { load(); }, [month, year]);
  useEffect(() => { if (isHR) employeeAPI.getAll({ limit:200 }).then(({data}) => setEmployees(data.employees)); }, []);

  const load = async () => {
    try { const {data} = await payrollAPI.getAll({ month, year }); setPayrolls(data.payrolls); } catch {} finally { setLoading(false); }
  };

  const handleProcess = async (e) => {
    e.preventDefault();
    try { await payrollAPI.process({ ...form, month, year }); toast.success('Payroll processed!'); setShowModal(false); load(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const downloadPayslip = async (id, empId) => {
    try {
      const res = await payrollAPI.downloadPayslip(id);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = `payslip-${empId}.pdf`; a.click();
    } catch { toast.error('Download failed'); }
  };

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div>
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Process Payroll</h3><button className="btn-icon" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleProcess}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Employee *</label>
                  <select className="form-input form-select" required value={form.employeeId} onChange={e => setForm(f=>({...f,employeeId:e.target.value}))}>
                    <option value="">Select Employee</option>
                    {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name} - {emp.employeeId}</option>)}
                  </select>
                </div>
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Bonus (₹)</label><input className="form-input" type="number" value={form.bonus} onChange={e => setForm(f=>({...f,bonus:+e.target.value}))} /></div>
                  <div className="form-group"><label className="form-label">Overtime (₹)</label><input className="form-input" type="number" value={form.overtime} onChange={e => setForm(f=>({...f,overtime:+e.target.value}))} /></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Process</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="page-header">
        <div><h1 className="page-title">Payroll</h1><p className="page-subtitle">Salary management</p></div>
        <div style={{ display:'flex',gap:12 }}>
          <select className="form-input form-select" style={{ width:110 }} value={month} onChange={e => setMonth(+e.target.value)}>{months.map((m,i) => <option key={i} value={i+1}>{m}</option>)}</select>
          <select className="form-input form-select" style={{ width:90 }} value={year} onChange={e => setYear(+e.target.value)}>{[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}</select>
          {isHR && <button className="btn btn-primary" onClick={() => setShowModal(true)}>Process Payroll</button>}
        </div>
      </div>
      <div className="card">
        {loading ? <div className="loading-screen"><div className="spinner"/></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Employee</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Bonus</th><th>Net Salary</th><th>Status</th><th>Payslip</th></tr></thead>
              <tbody>
                {payrolls.length === 0 ? <tr><td colSpan={8} style={{ textAlign:'center',padding:40,color:'var(--gray-400)' }}>No payroll data for this period</td></tr>
                : payrolls.map(p => (
                  <tr key={p._id}>
                    <td><strong>{p.employee?.name}</strong><div style={{ fontSize:12,color:'var(--gray-400)' }}>{p.employee?.employeeId}</div></td>
                    <td>₹{p.basicSalary?.toLocaleString()}</td>
                    <td style={{ color:'var(--success)' }}>+₹{p.totalAllowances?.toLocaleString()}</td>
                    <td style={{ color:'var(--danger)' }}>-₹{p.totalDeductions?.toLocaleString()}</td>
                    <td style={{ color:'var(--warning)' }}>+₹{p.bonus?.toLocaleString()}</td>
                    <td><strong style={{ fontSize:16 }}>₹{p.netSalary?.toLocaleString()}</strong></td>
                    <td><span className={`badge ${p.status==='paid'?'badge-success':p.status==='processed'?'badge-info':'badge-gray'}`}>{p.status}</span></td>
                    <td><button className="btn btn-sm btn-secondary" onClick={() => downloadPayslip(p._id, p.employee?.employeeId)}>📄 PDF</button></td>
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

export default PayrollPage;
