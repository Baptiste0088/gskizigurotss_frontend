import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

const programs = [
  {
    name: 'Software Development',
    description: 'Learn programming, web and mobile application development, databases and computer networking.',
    subjects: ['Programming', 'Web development', 'Databases', 'Computer networks'],
  },
  {
    name: 'Building Construction',
    description: 'Develop practical knowledge in drawing, site work, building materials and safe construction methods.',
    subjects: ['Technical drawing', 'Site practice', 'Construction materials', 'Building methods'],
  },
  {
    name: 'Electricity',
    description: 'Build skills in electrical installation, wiring, maintenance and renewable energy basics.',
    subjects: ['Electrical installation', 'Wiring', 'Maintenance', 'Renewable energy'],
  },
  {
    name: 'Accounting',
    description: 'Study bookkeeping, finance, entrepreneurship and the software used in modern business.',
    subjects: ['Bookkeeping', 'Finance', 'Entrepreneurship', 'Business software'],
  },
];

export function Academics() {
  return (
    <main className="page">
      <section className="page-hero">
        <h1>Academic Programs</h1>
        <p>Competence-based training with classroom learning and real workshop or laboratory practice.</p>
      </section>
      <div className="page-content">
        <section className="page-section">
          <h2>Our programs</h2>
          <div className="content-grid two">
            {programs.map((program) => (
              <article className="program-card" key={program.name}>
                <h3>{program.name}</h3>
                <p>{program.description}</p>
                <ul className="page-list">
                  {program.subjects.map((subject) => <li key={subject}>{subject}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="page-section content-grid">
          <article className="info-card">
            <h2>Competence-based learning</h2>
            <p>
              Students practice the knowledge they acquire through assignments,
              projects, demonstrations and supervised technical activities.
            </p>
          </article>
          <article className="info-card">
            <h2>Learning support</h2>
            <p>
              Teachers, workshops and laboratory activities support learners as
              they develop both technical ability and professional habits.
            </p>
          </article>
        </section>

        <div className="page-actions">
          <Link className="page-button" to="/admission">Apply for admission</Link>
          <Link className="page-button secondary" to="/contact">Ask about a program</Link>
        </div>
      </div>
    </main>
  );
}