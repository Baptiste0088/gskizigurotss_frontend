import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

export function TeacherLayout() {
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
      <aside className="bursar-sidebar" aria-label="Teacher navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">T</span>
          <div>
            <strong>Teacher Portal</strong>
            <small>Class management</small>
          </div>
        </div>

        <nav className="bursar-nav">
          <NavLink
            to="/dashboard/teacher"
            end
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">⌂</span> Dashboard
          </NavLink>
          <NavLink
            to="/dashboard/teacher/classes"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">▦</span> My classes
          </NavLink>
          <NavLink
            to="/dashboard/teacher/students"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">♙</span> Students
          </NavLink>
          <NavLink
            to="/dashboard/teacher/assessments"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">✓</span> Assessments
          </NavLink>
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
