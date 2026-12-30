import React from 'react';
import { useLocation } from 'react-router-dom';
import './Dashboard.css';

export function ParentRecords({ recordType }) {
  const location = useLocation();
  let storedStudentName = '';
  try {
    storedStudentName =
      JSON.parse(sessionStorage.getItem('parent-record-access') || '{}')
        ?.studentName || '';
  } catch {
    storedStudentName = '';
  }
  const student = location.state?.student;
  const isMarks = recordType === 'marks';
  const title = isMarks ? 'Student marks' : 'Student discipline';
  const studentName =
    student?.full_name ||
    student?.full_names ||
    student?.name ||
    storedStudentName ||
    'Selected student';

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-role">Parent portal</p>
            <h1>{title}</h1>
            <p>{isMarks ? 'View assigned student marks.' : 'View assigned student discipline records.'}</p>
          </div>
        </header>
        <section className="users-panel" aria-labelledby="parent-record-title">
          <div className="users-panel-header">
            <div>
              <p className="users-kicker">{studentName}</p>
              <h2 id="parent-record-title">{title}</h2>
            </div>
          </div>
          <p className="users-empty">
            {isMarks
              ? 'No marks records are available for this student.'
              : 'No discipline records are available for this student.'}
          </p>
        </section>
      </section>
    </main>
  );
}
