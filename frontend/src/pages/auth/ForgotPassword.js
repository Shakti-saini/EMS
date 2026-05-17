import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
      toast.success('Reset link sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' }}>
      <div style={{ width:'100%',maxWidth:420,padding:24 }}>
        <div style={{ background:'rgba(255,255,255,0.05)',borderRadius:20,padding:32,border:'1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ fontSize:22,fontWeight:700,color:'white',marginBottom:8 }}>Forgot Password?</h2>
          <p style={{ color:'rgba(255,255,255,0.4)',fontSize:14,marginBottom:24 }}>Enter your email to receive a reset link</p>
          {sent ? (
            <div className="alert alert-success">✅ Check your email for the reset link!</div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label style={{ color:'rgba(255,255,255,0.7)',fontSize:13,display:'block',marginBottom:6 }}>Email Address</label>
                <input type="email" required className="form-input" style={{ background:'rgba(255,255,255,0.05)',border:'1.5px solid rgba(255,255,255,0.1)',color:'white' }} placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:'100%',justifyContent:'center',padding:12,marginTop:8 }}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}
          <Link to="/login" style={{ display:'block',textAlign:'center',marginTop:20,color:'var(--primary-light)',fontSize:14 }}>← Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
