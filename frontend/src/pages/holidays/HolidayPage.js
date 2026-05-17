import React, { useEffect, useState } from 'react';
import { holidayAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function HolidayPage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [holidays, setHolidays] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name:'', date:'', type:'company', description:'' });

  useEffect(() => { holidayAPI.getAll({ year }).then(({data}) => setHolidays(data.holidays)); }, [year]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await holidayAPI.create(form); toast.success('Holiday added!'); setModal(false); holidayAPI.getAll({ year }).then(({data}) => setHolidays(data.holidays)); } catch { toast.error('Failed'); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete holiday?')) return;
    try { await holidayAPI.delete(id); toast.success('Deleted!'); setHolidays(prev => prev.filter(h => h._id !== id)); } catch { toast.error('Failed'); }
  };

  const typeColors = { national:'#EF4444', regional:'#F59E0B', company:'#4F46E5', optional:'#10B981' };
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const byMonth = months.reduce((acc, m, i) => {
    acc[m] = holidays.filter(h => new Date(h.date).getMonth() === i);
    return acc;
  }, {});

  return (
    <div>
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Add Holiday</h3><button className="btn-icon" onClick={() => setModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Holiday Name *</label><input className="form-input" required value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" required value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} /></div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-input form-select" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                    <option value="national">National</option><option value="regional">Regional</option><option value="company">Company</option><option value="optional">Optional</option>
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Description</label><input className="form-input" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Holiday</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className="page-header">
        <div><h1 className="page-title">Holiday Calendar</h1><p className="page-subtitle">{holidays.length} holidays in {year}</p></div>
        <div style={{ display:'flex',gap:12 }}>
          <select className="form-input form-select" style={{ width:100 }} value={year} onChange={e => setYear(+e.target.value)}>
            {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {isHR && <button className="btn btn-primary" onClick={() => setModal(true)}>+ Add Holiday</button>}
        </div>
      </div>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:20 }}>
        {months.map(month => byMonth[month]?.length > 0 && (
          <div className="card" key={month}>
            <h3 style={{ fontWeight:700,marginBottom:16,color:'var(--gray-700)',fontSize:15 }}>{month}</h3>
            {byMonth[month].map(h => (
              <div key={h._id} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--gray-50)' }}>
                <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                  <div style={{ width:36,height:36,borderRadius:8,background:typeColors[h.type]+'20',color:typeColors[h.type],display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:14 }}>
                    {new Date(h.date).getDate()}
                  </div>
                  <div>
                    <p style={{ fontSize:14,fontWeight:500 }}>{h.name}</p>
                    <span style={{ fontSize:11,background:typeColors[h.type]+'20',color:typeColors[h.type],padding:'1px 8px',borderRadius:20 }}>{h.type}</span>
                  </div>
                </div>
                {isHR && <button className="btn-icon" onClick={() => handleDelete(h._id)}>🗑️</button>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
