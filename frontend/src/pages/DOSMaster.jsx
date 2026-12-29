import React from 'react';
import { useLocation } from 'react-router-dom';
import './Dashboard.css';

const PAGE_TITLES = {
  '/dashboard/dos': ['DOS Dashboard', 'Oversee academic records, teaching, student performance and departments.'],
  '/dashboard/dos/teacher-management': ['Teacher Management', 'Manage teacher profiles, departments and teaching allocations.'],
  '/dashboard/dos/student-academic-records': ['Student Academic Records', 'Review and manage student academic records.'],
  '/dashboard/dos/academic-progress': ['Academic Progress', 'Monitor student performance and term progress.'],
  '/dashboard/dos/class-management': ['Class Management', 'Manage classes, enrolments and class assignments.'],
  '/dashboard/dos/subject-management': ['Subject Management', 'Manage subjects and subject allocations.'],
  '/dashboard/dos/student-consultation': ['Student Consultation', 'Record academic guidance and student consultations.'],
  '/dashboard/dos/marks-management': ['Marks Management', 'Enter and review assessment marks and results.'],
};

export function DOSMaster() {
  const location = useLocation();
  const [title, description] = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard/dos'];

  return (
    <section className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Director of Studies</p>
          <h1>{title}</h1>
        </div>
      </header>
      <p className="dashboard-description">{description}</p>
      <div className="dashboard-grid">
        <article className="dashboard-card">
          <h2>Academic overview</h2>
          <p>Review current academic activity and progress.</p>
        </article>
        <article className="dashboard-card">
          <h2>Student follow-up</h2>
          <p>Track students who need academic support.</p>
        </article>
        <article className="dashboard-card">
          <h2>Reports</h2>
          <p>Access academic reports and performance summaries.</p>
        </article>
      </div>
    </section>
  );
}
