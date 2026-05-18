import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/* ─── tiny animation helper ─── */
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

/* ─── data ─── */
const features = [
  { icon: '👥', title: 'Employee Profiles', desc: 'Centralized employee records with auto-generated IDs, photo uploads, and complete personal & professional details.' },
  { icon: '⏱️', title: 'Smart Attendance', desc: 'One-click check-in/check-out with late tracking, geo-location support, and monthly reports auto-generated.' },
  { icon: '📅', title: 'Leave Management', desc: 'Apply, approve or reject leaves with real-time balance tracking across Sick, Casual and Paid leave types.' },
  { icon: '💰', title: 'Payroll Engine', desc: 'Auto-compute salaries with allowances, PF, ESI, TDS deductions and one-click PDF payslip download.' },
  { icon: '✅', title: 'Task Tracker', desc: 'Assign tasks with priorities and deadlines, track progress in real-time, add comments and update status.' },
  { icon: '⭐', title: 'Performance Reviews', desc: 'Rate employees on KPIs, productivity, teamwork and communication with manager feedback and goal setting.' },
  { icon: '📢', title: 'Notice Board', desc: 'Pin company announcements, holiday notices and policy updates with role-based audience targeting.' },
  { icon: '📄', title: 'Document Vault', desc: 'Securely upload and manage Aadhaar, PAN, offer letters, resumes and certificates with cloud storage.' },
  { icon: '💬', title: 'Real-time Chat', desc: 'Built-in messaging between team members powered by Socket.io for instant notifications and updates.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Visual charts for attendance trends, department distribution, payroll expenses and task completion rates.' },
  { icon: '🏢', title: 'Departments', desc: 'Create and manage departments, assign heads, view headcounts and organize your org structure clearly.' },
  { icon: '⚙️', title: 'Admin Settings', desc: 'Configure company details, SMTP email, work timings, leave quotas, and payroll percentages from one panel.' },
];

const roles = [
  { role: 'Admin', color: '#4F46E5', bg: '#EDE9FE', perks: ['Full system access', 'Manage all employees', 'Process payroll', 'System settings', 'View all reports'] },
  { role: 'HR Manager', color: '#059669', bg: '#D1FAE5', perks: ['Add & edit employees', 'Approve/reject leaves', 'Post notices', 'Review performance', 'Process payroll'] },
  { role: 'Employee', color: '#D97706', bg: '#FEF3C7', perks: ['Personal dashboard', 'Attendance check-in', 'Apply for leaves', 'View payslips', 'Chat with team'] },
];

const stats = [
  { value: '14+', label: 'Core Modules' },
  { value: '3', label: 'User Roles' },
  { value: '100%', label: 'Open Source' },
  { value: '∞', label: 'Employees Supported' },
];

/* ─── NAVBAR ─── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: scrolled ? 'rgba(10,10,20,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : 'none',
      transition: 'all 0.4s ease', padding: '0 5%',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', fontSize: 16 }}>E</div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: 'white', letterSpacing: -0.5 }}>
          EMS<span style={{ color: '#818CF8' }}>Pro</span>
        </span>
      </div>

      {/* Nav links + Login */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {['Features', 'Roles', 'Pricing'].map(item => (
          <a key={item} href={`#${item.toLowerCase()}`}
            style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 500, padding: '8px 14px', borderRadius: 8, textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={e => e.target.style.color = 'white'}
            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}>
            {item}
          </a>
        ))}
        <Link to="/login" style={{
          marginLeft: 8, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', color: 'white',
          padding: '9px 22px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          textDecoration: 'none', boxShadow: '0 0 20px rgba(79,70,229,0.5)', transition: 'all 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(79,70,229,0.7)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(79,70,229,0.5)'; }}>
          Login →
        </Link>
      </div>
    </nav>
  );
}

/* ─── HERO ─── */
function Hero() {
  return (
    <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '120px 5% 80px', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '15%', left: '10%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(79,70,229,0.25) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '50%', right: '20%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(14,165,233,0.15) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />

      <div style={{ textAlign: 'center', maxWidth: 860, position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(79,70,229,0.4)', borderRadius: 100, padding: '6px 18px', marginBottom: 32, fontSize: 13, color: '#A5B4FC', fontWeight: 600, letterSpacing: 0.5 }}>
          ✦ Full-Stack MERN Application
        </div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(42px, 7vw, 84px)', fontWeight: 900, lineHeight: 1.05, color: 'white', margin: '0 0 24px', letterSpacing: -2 }}>
          Manage Your Team<br />
          <span style={{ background: 'linear-gradient(135deg, #818CF8, #C084FC, #38BDF8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Effortlessly.
          </span>
        </h1>
        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', lineHeight: 1.7, maxWidth: 580, margin: '0 auto 48px' }}>
          A complete Employee Management System with 14+ modules — from attendance and payroll to performance reviews and real-time chat. Built for modern businesses.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', color: 'white', padding: '14px 32px', borderRadius: 12, fontSize: 16, fontWeight: 700, textDecoration: 'none', boxShadow: '0 0 40px rgba(79,70,229,0.5)' }}>
            Get Started Free →
          </Link>
          <a href="#features" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '14px 32px', borderRadius: 12, fontSize: 16, fontWeight: 600, textDecoration: 'none' }}>
            See Features ↓
          </a>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 0, justifyContent: 'center', marginTop: 72, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 40 }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{ flex: 1, textAlign: 'center', padding: '0 24px', borderRight: i < stats.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: 'white', letterSpacing: -1 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── FEATURES ─── */
function Features() {
  const [ref, visible] = useInView();
  return (
    <section id="features" ref={ref} style={{ padding: '100px 5%', background: 'rgba(255,255,255,0.02)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)', transition: 'all 0.7s ease' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#818CF8', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 12 }}>Everything You Need</p>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, color: 'white', margin: '0 0 16px', letterSpacing: -1 }}>14 Powerful Modules</h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.45)', maxWidth: 500, margin: '0 auto' }}>Every tool your HR team needs, all in one platform</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {features.map((f, i) => (
            <div key={f.title} style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16,
              padding: 28, cursor: 'default', transition: 'all 0.3s ease',
              opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)',
              transitionDelay: `${i * 40}ms`,
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,70,229,0.1)'; e.currentTarget.style.borderColor = 'rgba(79,70,229,0.4)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.transform = 'none'; }}>
              <div style={{ fontSize: 28, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 700, color: 'white', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── ROLES ─── */
function Roles() {
  const [ref, visible] = useInView();
  return (
    <section id="roles" ref={ref} style={{ padding: '100px 5%' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)', transition: 'all 0.7s ease' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#818CF8', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 12 }}>Role-Based Access</p>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, color: 'white', margin: 0, letterSpacing: -1 }}>Three Roles, One System</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {roles.map((r, i) => (
            <div key={r.role} style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20, padding: 36,
              opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)',
              transition: `all 0.6s ease ${i * 120}ms`,
            }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: r.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <span style={{ fontSize: 22 }}>
                  {r.role === 'Admin' ? '🔐' : r.role === 'HR Manager' ? '👩‍💼' : '👤'}
                </span>
              </div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: 'white', marginBottom: 20 }}>{r.role}</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {r.perks.map(p => (
                  <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', background: r.bg, color: r.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>✓</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── TECH STACK ─── */
function TechStack() {
  const [ref, visible] = useInView();
  const techs = [
    { name: 'MongoDB',    color: '#4DB33D', desc: 'NoSQL Database' },
    { name: 'Express.js', color: '#68A063', desc: 'Backend API' },
    { name: 'React 18',   color: '#61DAFB', desc: 'Frontend UI' },
    { name: 'Node.js',    color: '#8CC84B', desc: 'Runtime' },
    { name: 'Socket.io',  color: '#ffffff', desc: 'Real-time Chat' },
    { name: 'JWT',        color: '#D63AFF', desc: 'Auth & Security' },
    { name: 'Cloudinary', color: '#3448C5', desc: 'File Uploads' },
    { name: 'PDFKit',     color: '#F44336', desc: 'Payslip PDF' },
  ];
  return (
    <section ref={ref} style={{ padding: '80px 5%', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 36 }}>Built With Modern Tech</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {techs.map((t, i) => (
            <div key={t.name} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'scale(0.9)', transition: `all 0.4s ease ${i * 60}ms` }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.color }} />
              <span style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>{t.name}</span>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>{t.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── PRICING ─── */
function Pricing() {
  return (
    <section id="pricing" style={{ padding: '100px 5%' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#818CF8', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 12 }}>Simple Pricing</p>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, color: 'white', margin: '0 0 16px', letterSpacing: -1 }}>Open Source & Free</h2>
        <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.45)', marginBottom: 56 }}>Deploy on your own server. Full source code included. No monthly fees.</p>
        <div style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.1))', border: '1px solid rgba(79,70,229,0.3)', borderRadius: 24, padding: '52px 48px' }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 72, fontWeight: 900, color: 'white', lineHeight: 1 }}>₹0</div>
          <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', marginBottom: 40, marginTop: 8 }}>One-time. Forever.</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, maxWidth: 480, margin: '0 auto 40px', textAlign: 'left' }}>
            {['Full source code', 'All 14+ modules', 'Unlimited employees', 'Self-hosted', 'Real-time features', 'PDF payslip generation', 'Email notifications', 'Mobile responsive'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>
                <span style={{ color: '#4ADE80', fontSize: 16 }}>✓</span> {f}
              </div>
            ))}
          </div>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', color: 'white', padding: '16px 40px', borderRadius: 12, fontSize: 16, fontWeight: 700, textDecoration: 'none', boxShadow: '0 0 40px rgba(79,70,229,0.5)' }}>
            Launch EMS Now →
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── FOOTER ─── */
function Footer() {
  return (
    <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '40px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 30, height: 30, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: 'white', fontSize: 13 }}>E</div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, color: 'rgba(255,255,255,0.6)', fontSize: 16 }}>EMSPro</span>
      </div>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.25)' }}>© 2025 EMSPro. Built with MERN Stack.</p>
      <Link to="/login" style={{ fontSize: 14, color: '#818CF8', fontWeight: 600, textDecoration: 'none' }}>Login to Dashboard →</Link>
    </footer>
  );
}

/* ─── MAIN EXPORT ─── */
export default function LandingPage() {
  return (
    <div style={{ background: '#070711', minHeight: '100vh', fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      <Navbar />
      <Hero />
      <Features />
      <Roles />
      <TechStack />
      <Pricing />
      <Footer />
    </div>
  );
}