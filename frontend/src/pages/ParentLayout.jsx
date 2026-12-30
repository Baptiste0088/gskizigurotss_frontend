import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './BursarDashboard.css';

export function ParentLayout() {
  const navigate = useNavigate();
  const [recordAccess, setRecordAccess] = useState({
    studentId: '',
    studentName: '',
    enabled: false,
  });

  useEffect(() => {
    const loadRecordAccess = () => {
      try {
        const storedAccess = JSON.parse(
          sessionStorage.getItem('parent-record-access') || '{}',
        );
        setRecordAccess({
          studentId: storedAccess?.studentId || '',
          studentName: storedAccess?.studentName || '',
          enabled: Boolean(storedAccess?.enabled),
        });
      } catch {
        setRecordAccess({ studentId: '', studentName: '', enabled: false });
      }
    };

    loadRecordAccess();
    window.addEventListener('parent-record-access-change', loadRecordAccess);
    return () =>
      window.removeEventListener('parent-record-access-change', loadRecordAccess);
  }, []);

  const logout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('parent-record-access');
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
            to="/dashboard/parent/payments"
            className={({ isActive }) => `bursar-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">RWF</span> Payments
          </NavLink>
          <NavLink
            to="/dashboard/parent/marks"
            className={({ isActive }) =>
              `bursar-nav-link ${isActive ? 'active' : ''} ${
                recordAccess.enabled ? '' : 'disabled'
              }`
            }
            aria-disabled={!recordAccess.enabled}
            tabIndex={recordAccess.enabled ? 0 : -1}
            title={
              recordAccess.enabled
                ? `View marks for ${recordAccess.studentName || 'selected student'}`
                : 'Open the student payments first. Marks are available at 75% or more of the required fee.'
            }
            onClick={(event) => {
              if (!recordAccess.enabled) event.preventDefault();
            }}
          >
            <span aria-hidden="true">M</span> View marks
          </NavLink>
          <NavLink
            to="/dashboard/parent/discipline"
            className={({ isActive }) =>
              `bursar-nav-link ${isActive ? 'active' : ''} ${
                recordAccess.enabled ? '' : 'disabled'
              }`
            }
            aria-disabled={!recordAccess.enabled}
            tabIndex={recordAccess.enabled ? 0 : -1}
            title={
              recordAccess.enabled
                ? `View discipline for ${recordAccess.studentName || 'selected student'}`
                : 'Open the student payments first. Discipline is available at 75% or more of the required fee.'
            }
            onClick={(event) => {
              if (!recordAccess.enabled) event.preventDefault();
            }}
          >
            <span aria-hidden="true">D</span> View Discipline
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
