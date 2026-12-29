import React from 'react';
import { useLocation } from 'react-router-dom';
import './Dashboard.css';

const PAGE_TITLES = {
  '/dashboard/dod': ['Discipline Dashboard', 'Monitor student conduct, attendance and welfare.'],
  '/dashboard/dod/student-behaviour': ['Student Behaviour', 'Record and review student behaviour.'],
  '/dashboard/dod/discipline-records': ['Discipline Records', 'Manage official discipline records.'],
  '/dashboard/dod/student-warnings': ['Student Warnings', 'Issue and track student warnings.'],
  '/dashboard/dod/punishments': ['Punishments', 'Record approved disciplinary actions.'],
  '/dashboard/dod/student-permissions': ['Student Permissions', 'Manage student permission requests.'],
  '/dashboard/dod/attendance-monitoring': ['Attendance Monitoring', 'Review daily student attendance.'],
  '/dashboard/dod/parent-communication': ['Parent Communication', 'Communicate discipline updates to parents.'],
  '/dashboard/dod/student-collaboration': ['Student Collaboration', 'Coordinate student support activities.'],
  '/dashboard/dod/discipline-reports': ['Discipline Reports', 'Review discipline reports and trends.'],
};

export function DisciplineMaster() {
  const location = useLocation();
  const [title, description] = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard/dod'];

  return (
    <section className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Discipline Master</p>
          <h1>{title}</h1>
        </div>
      </header>
      <p className="dashboard-description">{description}</p>
      <div className="dashboard-grid">
        <article className="dashboard-card">
          <h2>Active records</h2>
          <p>Review current discipline activity.</p>
        </article>
        <article className="dashboard-card">
          <h2>Student follow-up</h2>
          <p>Track students requiring support or action.</p>
        </article>
        <article className="dashboard-card">
          <h2>Recent reports</h2>
          <p>View the latest discipline information.</p>
        </article>
      </div>
    </section>
  );
}
