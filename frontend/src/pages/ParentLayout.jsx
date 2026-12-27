import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

export function ParentLayout() {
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
      <aside className="bursar-sidebar" aria-label="Parent navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">P</span>
          <div>
            <strong>Parent Portal</strong>
            <small>Student information</small>
          </div>
        </div>

        <nav className="bursar-nav">
          <NavLink
            to="/dashboard/parent"
            end
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">⌂</span> Dashboard
          </NavLink>
          <NavLink
            to="/dashboard/parent/students"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">♙</span> My students
          </NavLink>
          <NavLink
            to="/dashboard/parent/progress"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">▥</span> Academic progress
          </NavLink>
          <NavLink
            to="/dashboard/parent/payments"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">RWF</span> Payments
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
