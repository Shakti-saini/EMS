import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import Topbar from './Topbar';

const navItems = [
  { section: 'Main', items: [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  ]},
  { section: 'People', items: [
    { path: '/employees', icon: '👥', label: 'Employees', roles: ['admin','hr'] },
    { path: '/departments', icon: '🏢', label: 'Departments', roles: ['admin','hr'] },
    { path: '/profile', icon: '👤', label: 'My Profile', roles: ['employee'] },
  ]},
  { section: 'Work', items: [
    { path: '/attendance', icon: '⏰', label: 'Attendance' },
    { path: '/leaves', icon: '📅', label: 'Leave Management' },
    { path: '/tasks', icon: '✅', label: 'Tasks' },
    { path: '/performance', icon: '⭐', label: 'Performance' },
  ]},
  { section: 'Finance', items: [
    { path: '/payroll', icon: '💰', label: 'Payroll', roles: ['admin','hr'] },
  ]},
  { section: 'Company', items: [
    { path: '/notices', icon: '📢', label: 'Notice Board' },
    { path: '/holidays', icon: '🎉', label: 'Holidays' },
    { path: '/documents', icon: '📁', label: 'Documents' },
    { path: '/chat', icon: '💬', label: 'Chat' },
  ]},
  { section: 'Admin', items: [
    { path: '/settings', icon: '⚙️', label: 'Settings', roles: ['admin'] },
  ]},
];

export default function Layout() {
  const { user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const canView = (item) => !item.roles || item.roles.includes(user?.role);

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:99 }} onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h1>E<span>MS</span></h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>Employee Management</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(section => {
            const visibleItems = section.items.filter(canView);
            if (!visibleItems.length) return null;
            return (
              <div className="nav-section" key={section.section}>
                <p className="nav-section-title">{section.section}</p>
                {visibleItems.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textAlign: 'center' }}>EMS v1.0.0</p>
        </div>
      </aside>

      <div className="main-content">
        <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
