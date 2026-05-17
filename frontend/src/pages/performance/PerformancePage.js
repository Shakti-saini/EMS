// PerformancePage
import React, { useEffect, useState } from 'react';
import { performanceAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

function StarRating({ value, onChange }) {
  return (
    <div style={{ display:'flex',gap:4 }}>
      {[1,2,3,4,5].map(n => (
        <span key={n} onClick={() => onChange && onChange(n)} style={{ fontSize:20,cursor:onChange?'pointer':'default',color:n<=value?'#F59E0B':'var(--gray-200)' }}>★</span>
      ))}
    </div>
  );
}

export default function PerformancePage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [performances, setPerformances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ employee:'', period:{ month:new Date().getMonth()+1, year:new Date().getFullYear() }, ratings:{ productivity:3,quality:3,teamwork:3,communication:3,punctuality:3,leadership:3 }, feedback:'', strengths:'', improvements:'' });

  useEffect(() => {
    performanceAPI.getAll().then(({data}) => setPerformances(data.performances));
    if (isHR) employeeAPI.getAll({ limit:200 }).then(({data}) => setEmployees(data.employees));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await performanceAPI.create(form); toast.success('Review submitted!'); setModal(false); performanceAPI.getAll().then(({data}) => setPerformances(data.performances)); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const setRating = (key, val) => setForm(f => ({ ...f, ratings: { ...f.ratings, [key]: val } }));

  return (
    <div>
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Add Performance Review</h3><button className="btn-icon" onClick={() => setModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Employee *</label>
                  <select className="form-input form-select" required value={form.employee} onChange={e => setForm(f=>({...f,employee:e.target.value}))}>
                    <option value="">Select Employee</option>
                    {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom:16 }}>
                  <p className="form-label" style={{ marginBottom:12 }}>Ratings</p>
                  {Object.keys(form.ratings).map(key => (
                    <div key={key} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--gray-100)' }}>
                      <span style={{ fontSize:14,textTransform:'capitalize',fontWeight:500 }}>{key}</span>
                      <StarRating value={form.ratings[key]} onChange={v => setRating(key, v)} />
                    </div>
                  ))}
                </div>
                <div className="form-group"><label className="form-label">Strengths</label><textarea className="form-input" rows={2} value={form.strengths} onChange={e => setForm(f=>({...f,strengths:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Areas of Improvement</label><textarea className="form-input" rows={2} value={form.improvements} onChange={e => setForm(f=>({...f,improvements:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Manager Feedback</label><textarea className="form-input" rows={3} value={form.feedback} onChange={e => setForm(f=>({...f,feedback:e.target.value}))} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Review</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="page-header">
        <div><h1 className="page-title">Performance</h1></div>
        {isHR && <button className="btn btn-primary" onClick={() => setModal(true)}>+ Add Review</button>}
      </div>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:20 }}>
        {performances.map(p => (
          <div className="card" key={p._id}>
            <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:16 }}>
              <div className="avatar" style={{ background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,borderRadius:'50%' }}>
                {p.employee?.name?.charAt(0)}
              </div>
              <div>
                <h3 style={{ fontWeight:600 }}>{p.employee?.name}</h3>
                <p style={{ fontSize:12,color:'var(--gray-400)' }}>{p.period?.month}/{p.period?.year}</p>
              </div>
              <div style={{ marginLeft:'auto',textAlign:'center' }}>
                <div style={{ fontSize:24,fontWeight:800,color:'var(--warning)' }}>{p.overallRating?.toFixed(1)}</div>
                <StarRating value={Math.round(p.overallRating||0)} />
              </div>
            </div>
            {Object.entries(p.ratings||{}).map(([key,val]) => (
              <div key={key} style={{ display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--gray-50)' }}>
                <span style={{ fontSize:13,textTransform:'capitalize',color:'var(--gray-600)' }}>{key}</span>
                <StarRating value={val} />
              </div>
            ))}
            {p.feedback && <p style={{ marginTop:12,fontSize:13,color:'var(--gray-500)',fontStyle:'italic' }}>"{p.feedback}"</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
