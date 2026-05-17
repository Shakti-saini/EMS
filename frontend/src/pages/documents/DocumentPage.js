// DocumentPage
import React, { useEffect, useState } from 'react';
import { documentAPI, employeeAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export function DocumentPage() {
  const { user } = useAuthStore();
  const isHR = ['admin','hr'].includes(user?.role);
  const [documents, setDocuments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [myEmp, setMyEmp] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isHR) employeeAPI.getAll({ limit:200 }).then(({data}) => setEmployees(data.employees));
    else employeeAPI.getMyProfile().then(({data}) => { setMyEmp(data.employee); loadDocs(data.employee._id); });
  }, []);

  const loadDocs = async (empId) => {
    try { const {data} = await documentAPI.getByEmployee(empId); setDocuments(data.documents); } catch {}
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('employee', isHR ? selectedEmp : myEmp?._id);
    setUploading(true);
    try {
      await documentAPI.upload(fd);
      toast.success('Document uploaded!');
      loadDocs(isHR ? selectedEmp : myEmp?._id);
      e.target.reset();
    } catch (err) { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  const docTypeIcon = { aadhaar:'🪪', pan:'📄', 'offer-letter':'📋', resume:'📑', 'experience-letter':'🏆', certificate:'🏅', other:'📁' };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">Documents</h1></div>
      {isHR && (
        <div className="card" style={{ marginBottom:20 }}>
          <div className="form-group">
            <label className="form-label">Select Employee</label>
            <select className="form-input form-select" value={selectedEmp} onChange={e => { setSelectedEmp(e.target.value); if(e.target.value) loadDocs(e.target.value); }}>
              <option value="">Select Employee</option>
              {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name} - {emp.employeeId}</option>)}
            </select>
          </div>
        </div>
      )}
      {(selectedEmp || myEmp) && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom:16 }}>Upload Document</h3>
            <form onSubmit={handleUpload}>
              <div className="form-group"><label className="form-label">Document Name *</label><input className="form-input" name="name" required placeholder="e.g. Aadhaar Card" /></div>
              <div className="form-group">
                <label className="form-label">Document Type *</label>
                <select className="form-input form-select" name="type" required>
                  <option value="aadhaar">Aadhaar</option><option value="pan">PAN Card</option><option value="offer-letter">Offer Letter</option><option value="resume">Resume</option><option value="experience-letter">Experience Letter</option><option value="certificate">Certificate</option><option value="other">Other</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">File *</label><input className="form-input" name="document" type="file" required /></div>
              <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload Document'}</button>
            </form>
          </div>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom:16 }}>Uploaded Documents</h3>
            {documents.length === 0 ? <div className="empty-state"><div className="empty-state-icon">📁</div><h3>No documents</h3></div> :
            documents.map(doc => (
              <div key={doc._id} style={{ display:'flex',alignItems:'center',gap:12,padding:'12px 0',borderBottom:'1px solid var(--gray-100)' }}>
                <span style={{ fontSize:24 }}>{docTypeIcon[doc.type]||'📄'}</span>
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:500,fontSize:14 }}>{doc.name}</p>
                  <p style={{ fontSize:12,color:'var(--gray-400)',textTransform:'capitalize' }}>{doc.type} • {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <a href={doc.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary">View</a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentPage;
