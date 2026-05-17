import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { dashboardAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: color + '20' }}>
      <span>{icon}</span>
    </div>
    <div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--success)', marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const { data: res } = await dashboardAPI.getData();
      setData(res);
    } catch {} finally { setLoading(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  const stats = data?.stats || {};
  const deptData = data?.departmentData || [];
  const trend = data?.attendanceTrend || [];

  const doughnutData = {
    labels: deptData.map(d => d.name),
    datasets: [{ data: deptData.map(d => d.count), backgroundColor: ['#4F46E5','#10B981','#F59E0B','#EF4444','#0EA5E9','#8B5CF6'], borderWidth: 0 }]
  };

  const lineData = {
    labels: trend.slice(-14).map(t => t._id?.split('-')[2] || ''),
    datasets: [
      { label: 'Present', data: trend.slice(-14).map(t => t.present), borderColor: '#10B981', backgroundColor: '#10B98120', tension: 0.4, fill: true },
      { label: 'Absent', data: trend.slice(-14).map(t => t.absent), borderColor: '#EF4444', backgroundColor: '#EF444420', tension: 0.4, fill: true },
    ]
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your organization</p>
        </div>
        <button className="btn btn-primary" onClick={loadData}>🔄 Refresh</button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees || 0} color="#4F46E5" />
        <StatCard icon="✅" label="Present Today" value={stats.todayAttendance || 0} color="#10B981" />
        <StatCard icon="📋" label="Pending Leaves" value={stats.pendingLeaves || 0} color="#F59E0B" />
        <StatCard icon="💰" label="Monthly Payroll" value={`₹${((stats.monthlySalaryExpense || 0)/1000).toFixed(0)}K`} color="#0EA5E9" />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Attendance Trend */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📈 Attendance Trend (Last 14 days)</h3>
          </div>
          <div className="chart-container">
            <Line data={lineData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }} />
          </div>
        </div>

        {/* Department Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🏢 Department Distribution</h3>
          </div>
          <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {deptData.length > 0 ? (
              <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
            ) : (
              <div className="empty-state"><div className="empty-state-icon">🏢</div><h3>No department data</h3></div>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📌 Recent Tasks</h3>
          </div>
          {(data?.recentTasks || []).length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">✅</div><h3>No tasks</h3></div>
          ) : (data?.recentTasks || []).map(task => (
            <div key={task._id} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid var(--gray-100)' }}>
              <div>
                <p style={{ fontSize:14,fontWeight:500 }}>{task.title}</p>
                <p style={{ fontSize:12,color:'var(--gray-400)',marginTop:2 }}>Priority: {task.priority}</p>
              </div>
              <span className={`badge badge-${task.status==='completed'?'success':task.status==='in-progress'?'info':'warning'}`}>
                {task.status}
              </span>
            </div>
          ))}
        </div>

        {/* Upcoming Holidays */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🎉 Upcoming Holidays</h3>
          </div>
          {(data?.upcomingHolidays || []).length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📅</div><h3>No upcoming holidays</h3></div>
          ) : (data?.upcomingHolidays || []).map(h => (
            <div key={h._id} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid var(--gray-100)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                <div style={{ width:42,height:42,borderRadius:10,background:'var(--primary)',color:'white',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700 }}>
                  <span>{new Date(h.date).getDate()}</span>
                  <span>{new Date(h.date).toLocaleString('default',{month:'short'})}</span>
                </div>
                <div>
                  <p style={{ fontSize:14,fontWeight:500 }}>{h.name}</p>
                  <p style={{ fontSize:12,color:'var(--gray-400)' }}>{h.type}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
