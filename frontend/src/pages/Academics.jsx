import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

const programs = [
  {
    name: 'Nursery',
    description: 'Early childhood education that develops foundational learning, communication and social skills.',
    subjects: ['Early literacy', 'Numeracy', 'Social development', 'Play-based learning'],
  },
  {
    name: 'Lower Primary',
    description: 'Foundational primary education that builds core academic knowledge and learning habits.',
    subjects: ['Languages', 'Mathematics', 'Science', 'Social studies'],
  },
  {
    name: 'Upper Primary',
    description: 'Upper primary education that prepares learners for secondary study and independent learning.',
    subjects: ['Languages', 'Mathematics', 'Science', 'Social studies'],
  },
  {
    name: "O'Level",
    description: 'Ordinary level secondary education with a broad and structured academic foundation.',
    subjects: ['Core subjects', 'Science', 'Humanities', 'Practical learning'],
  },
  {
    name: 'TSS',
    description: 'Technical Secondary School programs focused on technology, software and computer systems.',
    subjects: ['Software Development', 'Computer System and Architecture'],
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