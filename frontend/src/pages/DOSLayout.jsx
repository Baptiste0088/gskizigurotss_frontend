import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

const links = [
  ['DOS Dashboard', '/dashboard/dos', '⌂'],
  ['Teacher Management', '/dashboard/dos/teacher-management', '♙'],
  ['Student Academic Records', '/dashboard/dos/student-academic-records', '▤'],
  ['Academic Progress', '/dashboard/dos/academic-progress', '▥'],
  ['Class Management', '/dashboard/dos/class-management', '▦'],
  ['Subject Management', '/dashboard/dos/subject-management', '📚'],
  ['Student Consultation', '/dashboard/dos/student-consultation', '💬'],
  ['Marks Management', '/dashboard/dos/marks-management', '✓'],
];

export function DOSLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('authenticatedUser');
    navigate('/login', { replace: true });
  };

  return (
    <div className="bursar-layout">
      <aside className="bursar-sidebar" aria-label="DOS navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">DOS</span>
          <div>
            <strong>Academic Office</strong>
            <small>Director of Studies</small>
          </div>
        </div>

        <nav className="bursar-nav">
          {links.map(([label, to, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard/dos'}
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
