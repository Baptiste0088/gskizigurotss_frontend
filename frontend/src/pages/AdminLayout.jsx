import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

export function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('authenticatedUser');
    navigate('/login', { replace: true });
  };

  const links = [
    ['Dashboard', '/dashboard/admin', '⌂', true],
    ['Users', '/dashboard/admin/users', '♙', false],
    ['Approvals', '/dashboard/admin/approvals', '✓', false],
    ['Reports', '/dashboard/admin/reports', '▥', false],
    ['Parent-Student', '/dashboard/admin/parent-student', 'P/S', false],
    ['Teacher-Class', '/dashboard/admin/teacher-class', 'T/C', false],
    ['Admission', '/dashboard/admin/admission', 'A', false],
  ];

  return (
    <div className="bursar-layout">
      <aside className="bursar-sidebar" aria-label="Administrator navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">A</span>
          <div>
            <strong>Administration</strong>
            <small>School management</small>
          </div>
        </div>
        <nav className="bursar-nav">
          {links.map(([label, to, icon, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
            >
              <span aria-hidden="true">{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="bursar-signout" onClick={logout}>
          ↪ Sign out
        </button>
      </aside>
      <main className="bursar-main">
        <Outlet />
      </main>
    </div>
  );
}
