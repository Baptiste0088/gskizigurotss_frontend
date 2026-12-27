import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

export function BursarLayout() {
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
      <aside className="bursar-sidebar" aria-label="Bursar navigation">
        <div className="bursar-sidebar-brand">
          <span className="bursar-sidebar-mark">B</span>
          <div>
            <strong>Bursar Office</strong>
            <small>Financial management</small>
          </div>
        </div>

        <nav className="bursar-nav">
          <NavLink
            to="/dashboard/bursar"
            end
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">⌂</span> Dashboard
          </NavLink>
          <NavLink
            to="/dashboard/bursar/classes"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">▦</span> Manage classes
          </NavLink>
          <NavLink
            to="/dashboard/bursar/students"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">♙</span> Manage students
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
