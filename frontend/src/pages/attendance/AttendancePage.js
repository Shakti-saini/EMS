import React, { useEffect, useState } from 'react';
import { attendanceAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [records, setRecords] = useState([]);
  const [myEmp, setMyEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [today, setToday] = useState(null);

  useEffect(() => { load(); }, [month, year]);
  useEffect(() => {
    if (!isHR) {
      employeeAPI.getMyProfile().then(({ data }) => { setMyEmp(data.employee); loadTodayStatus(data.employee._id); }).catch(() => {});
    } else {
      loadTodayStatus();
    }
  }, []);

  const load = async () => {
    try {
      const { data } = await attendanceAPI.getAll({ month, year, limit: 200 });
      setRecords(data.attendance);
    } catch {} finally { setLoading(false); }
  };

  const loadTodayStatus = async (empId) => {
    try {
      const { data } = await attendanceAPI.getAll({ month: new Date().getMonth()+1, year: new Date().getFullYear(), limit:1, ...(empId ? { employeeId: empId } : {}) });
      const todayRec = data.attendance.find(r => new Date(r.date).toDateString() === new Date().toDateString());
      setToday(todayRec || null);
    } catch {}
  };

  const handleCheckIn = async () => {
    if (!myEmp) return;
    try {
      const { data } = await attendanceAPI.checkIn({ employeeId: myEmp._id });
      toast.success(data.message);
      loadTodayStatus(myEmp._id); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleCheckOut = async () => {
    if (!myEmp) return;
    try {
      const { data } = await attendanceAPI.checkOut({ employeeId: myEmp._id });
      toast.success(data.message);
      loadTodayStatus(myEmp._id); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const statusBadge = { present:'badge-success', late:'badge-warning', absent:'badge-danger', 'half-day':'badge-info', 'on-leave':'badge-purple' };
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
        </div>
        <div style={{ display:'flex',gap:12 }}>
          <select className="form-input form-select" style={{ width:120 }} value={month} onChange={e => setMonth(+e.target.value)}>
            {months.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select className="form-input form-select" style={{ width:100 }} value={year} onChange={e => setYear(+e.target.value)}>
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Check In/Out Card for Employee */}
      {!isHR && myEmp && (
        <div className="card" style={{ marginBottom:24, background:'linear-gradient(135deg, #4F46E5, #7C3AED)', color:'white' }}>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between' }}>
            <div>
              <h3 style={{ fontSize:18,fontWeight:700,marginBottom:4 }}>Today's Attendance</h3>
              <p style={{ opacity:0.8,fontSize:14 }}>{new Date().toLocaleTimeString()}</p>
              {today?.checkIn?.time && <p style={{ marginTop:8,opacity:0.9 }}>✅ Checked in at {new Date(today.checkIn.time).toLocaleTimeString()}</p>}
              {today?.checkOut?.time && <p style={{ opacity:0.9 }}>🏁 Checked out at {new Date(today.checkOut.time).toLocaleTimeString()}</p>}
              {today?.isLate && <p style={{ marginTop:4,opacity:0.8,fontSize:13 }}>⚠️ Late by {today.lateMinutes} minutes</p>}
            </div>
            <div style={{ display:'flex',gap:12 }}>
              {!today?.checkIn?.time && (
                <button className="btn" style={{ background:'white',color:'var(--primary)',fontWeight:600 }} onClick={handleCheckIn}>Check In</button>
              )}
              {today?.checkIn?.time && !today?.checkOut?.time && (
                <button className="btn" style={{ background:'rgba(255,255,255,0.2)',color:'white',border:'1.5px solid rgba(255,255,255,0.4)',fontWeight:600 }} onClick={handleCheckOut}>Check Out</button>
              )}
              {today?.checkOut?.time && (
                <div style={{ background:'rgba(255,255,255,0.2)',padding:'10px 20px',borderRadius:8,fontSize:14,fontWeight:600 }}>
                  Total: {today.totalHours}h
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Attendance Records</h3>
          <span style={{ fontSize:13,color:'var(--gray-400)' }}>{records.length} records</span>
        </div>
        {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {isHR && <th>Employee</th>}
                  <th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Status</th><th>Late</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign:'center',padding:40,color:'var(--gray-400)' }}>No records found</td></tr>
                ) : records.map(r => (
                  <tr key={r._id}>
                    {isHR && <td><div style={{ fontWeight:500 }}>{r.employee?.name}<div style={{ fontSize:12,color:'var(--gray-400)' }}>{r.employee?.employeeId}</div></div></td>}
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>{r.checkIn?.time ? new Date(r.checkIn.time).toLocaleTimeString() : '—'}</td>
                    <td>{r.checkOut?.time ? new Date(r.checkOut.time).toLocaleTimeString() : '—'}</td>
                    <td><strong>{r.totalHours || 0}h</strong></td>
                    <td><span className={`badge ${statusBadge[r.status] || 'badge-gray'}`}>{r.status}</span></td>
                    <td>{r.isLate ? <span className="badge badge-warning">{r.lateMinutes}m late</span> : '—'}</td>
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
