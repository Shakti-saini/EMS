import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('company');

  useEffect(() => { settingsAPI.get().then(({data}) => setSettings(data.settings)).finally(() => setLoading(false)); }, []);

  const save = async () => {
    setSaving(true);
    try { await settingsAPI.update(settings); toast.success('Settings saved!'); } catch { toast.error('Failed'); } finally { setSaving(false); }
  };

  const set = (section, field, val) => setSettings(s => ({ ...s, [section]: { ...s[section], [field]: val } }));

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Settings</h1><p className="page-subtitle">Configure your EMS system</p></div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </div>
      <div className="tabs" style={{ marginBottom:24 }}>
        {['company','attendance','leave','payroll','smtp'].map(t => <div key={t} className={`tab ${tab===t?'active':''}`} onClick={() => setTab(t)} style={{ textTransform:'capitalize' }}>{t}</div>)}
      </div>
      <div className="card">
        {tab === 'company' && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Company Name</label><input className="form-input" value={settings?.company?.name||''} onChange={e => set('company','name',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={settings?.company?.email||''} onChange={e => set('company','email',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={settings?.company?.phone||''} onChange={e => set('company','phone',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Website</label><input className="form-input" value={settings?.company?.website||''} onChange={e => set('company','website',e.target.value)} /></div>
            <div className="form-group" style={{ gridColumn:'1/-1' }}><label className="form-label">Address</label><textarea className="form-input" rows={2} value={settings?.company?.address||''} onChange={e => set('company','address',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Timezone</label><input className="form-input" value={settings?.company?.timezone||''} onChange={e => set('company','timezone',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Currency</label><input className="form-input" value={settings?.company?.currency||''} onChange={e => set('company','currency',e.target.value)} /></div>
          </div>
        )}
        {tab === 'attendance' && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Work Start Time</label><input className="form-input" type="time" value={settings?.attendance?.workStartTime||'09:00'} onChange={e => set('attendance','workStartTime',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Work End Time</label><input className="form-input" type="time" value={settings?.attendance?.workEndTime||'18:00'} onChange={e => set('attendance','workEndTime',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Late Threshold (minutes)</label><input className="form-input" type="number" value={settings?.attendance?.lateThreshold||15} onChange={e => set('attendance','lateThreshold',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Half Day Threshold (hours)</label><input className="form-input" type="number" value={settings?.attendance?.halfDayThreshold||4} onChange={e => set('attendance','halfDayThreshold',+e.target.value)} /></div>
          </div>
        )}
        {tab === 'leave' && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Sick Leave Per Year</label><input className="form-input" type="number" value={settings?.leave?.sickLeavePerYear||12} onChange={e => set('leave','sickLeavePerYear',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Casual Leave Per Year</label><input className="form-input" type="number" value={settings?.leave?.casualLeavePerYear||12} onChange={e => set('leave','casualLeavePerYear',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Paid Leave Per Year</label><input className="form-input" type="number" value={settings?.leave?.paidLeavePerYear||15} onChange={e => set('leave','paidLeavePerYear',+e.target.value)} /></div>
          </div>
        )}
        {tab === 'payroll' && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">PF Percentage (%)</label><input className="form-input" type="number" step="0.1" value={settings?.payroll?.pfPercentage||12} onChange={e => set('payroll','pfPercentage',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">ESI Percentage (%)</label><input className="form-input" type="number" step="0.1" value={settings?.payroll?.esiPercentage||1.75} onChange={e => set('payroll','esiPercentage',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">TDS Percentage (%)</label><input className="form-input" type="number" step="0.1" value={settings?.payroll?.tdsPercentage||10} onChange={e => set('payroll','tdsPercentage',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">HRA Percentage (%)</label><input className="form-input" type="number" step="0.1" value={settings?.payroll?.hraPercentage||40} onChange={e => set('payroll','hraPercentage',+e.target.value)} /></div>
          </div>
        )}
        {tab === 'smtp' && (
          <div className="form-grid">
            <div className="form-group"><label className="form-label">SMTP Host</label><input className="form-input" value={settings?.smtp?.host||''} onChange={e => set('smtp','host',e.target.value)} placeholder="smtp.gmail.com" /></div>
            <div className="form-group"><label className="form-label">SMTP Port</label><input className="form-input" type="number" value={settings?.smtp?.port||587} onChange={e => set('smtp','port',+e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={settings?.smtp?.email||''} onChange={e => set('smtp','email',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Password / App Password</label><input className="form-input" type="password" value={settings?.smtp?.password||''} onChange={e => set('smtp','password',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">From Name</label><input className="form-input" value={settings?.smtp?.fromName||''} onChange={e => set('smtp','fromName',e.target.value)} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
