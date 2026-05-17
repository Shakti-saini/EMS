import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)' }}>
      <div style={{ width:'100%',maxWidth:420,padding:24 }}>
        {/* Logo */}
        <div style={{ textAlign:'center',marginBottom:40 }}>
          <div style={{ width:64,height:64,background:'var(--primary)',borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',boxShadow:'0 0 40px rgba(79,70,229,0.4)' }}>
            <span style={{ fontSize:28,color:'white',fontWeight:800 }}>E</span>
          </div>
          <h1 style={{ fontSize:28,fontWeight:800,color:'white' }}>EMS Portal</h1>
          <p style={{ color:'rgba(255,255,255,0.4)',fontSize:14,marginTop:6 }}>Employee Management System</p>
        </div>

        <div style={{ background:'rgba(255,255,255,0.05)',borderRadius:20,padding:32,border:'1px solid rgba(255,255,255,0.1)',backdropFilter:'blur(10px)' }}>
          <h2 style={{ fontSize:20,fontWeight:700,color:'white',marginBottom:8 }}>Sign in</h2>
          <p style={{ color:'rgba(255,255,255,0.4)',fontSize:14,marginBottom:24 }}>Enter your credentials to access the system</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label style={{ color:'rgba(255,255,255,0.7)',fontSize:13,fontWeight:500,display:'block',marginBottom:6 }}>Email Address</label>
              <input
                type="email" required
                className="form-input"
                style={{ background:'rgba(255,255,255,0.05)',border:'1.5px solid rgba(255,255,255,0.1)',color:'white' }}
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label style={{ color:'rgba(255,255,255,0.7)',fontSize:13,fontWeight:500,display:'block',marginBottom:6 }}>Password</label>
              <div style={{ position:'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'} required
                  className="form-input"
                  style={{ background:'rgba(255,255,255,0.05)',border:'1.5px solid rgba(255,255,255,0.1)',color:'white',paddingRight:44 }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'rgba(255,255,255,0.5)',cursor:'pointer' }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div style={{ textAlign:'right',marginBottom:24 }}>
              <Link to="/forgot-password" style={{ color:'var(--primary-light)',fontSize:13 }}>Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:'100%',justifyContent:'center',padding:'12px',fontSize:15,fontWeight:600 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop:20,padding:'14px',background:'rgba(79,70,229,0.1)',borderRadius:10,border:'1px solid rgba(79,70,229,0.2)' }}>
            <p style={{ fontSize:12,color:'rgba(255,255,255,0.5)',fontWeight:600,marginBottom:6 }}>Demo Credentials:</p>
            <p style={{ fontSize:12,color:'rgba(255,255,255,0.4)' }}>Admin: admin@company.com / Admin@123</p>
            <p style={{ fontSize:12,color:'rgba(255,255,255,0.4)' }}>HR: hr@company.com / Hr@123</p>
            <p style={{ fontSize:12,color:'rgba(255,255,255,0.4)' }}>Employee: john@company.com / Employee@123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
