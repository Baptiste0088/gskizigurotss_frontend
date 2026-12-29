import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

const links = [
  ['Dashboard', '/dashboard/dod', '⌂'],
  ['Student Behaviour', '/dashboard/dod/student-behaviour', '♙'],
  ['Discipline Records', '/dashboard/dod/discipline-records', '▤'],
  ['Student Warnings', '/dashboard/dod/student-warnings', '!'],
  ['Punishments', '/dashboard/dod/punishments', '⚖'],
  ['Student Permissions', '/dashboard/dod/student-permissions', '✓'],
  ['Attendance Monitoring', '/dashboard/dod/attendance-monitoring', '◷'],
  ['Parent Communication', '/dashboard/dod/parent-communication', '✉'],
  ['Student Collaboration', '/dashboard/dod/student-collaboration', '♟'],
  ['Discipline Reports', '/dashboard/dod/discipline-reports', '▥'],
];

export function DisciplineLayout() {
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
      <aside className="bursar-sidebar" aria-label="Discipline Master navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">DM</span>
          <div>
            <strong>Discipline Master</strong>
            <small>Student welfare</small>
          </div>
        </div>

        <nav className="bursar-nav">
          {links.map(([label, to, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard/dod'}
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
