import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

export function About() {
  return (
    <main className="page">
      <section className="page-hero">
        <h1>About G S Kiziguro TSS</h1>
        <p>
          A technical secondary school preparing young people for employment,
          further study and enterprise through science and technology.
        </p>
      </section>
      <div className="page-content">
        <section className="page-section content-grid">
          <article className="info-card accent-card">
            <h2>Our mission</h2>
            <p>
              To give every learner a quality technical education grounded in
              discipline, teamwork and innovation.
            </p>
          </article>
          <article className="info-card accent-card">
            <h2>Our vision</h2>
            <p>
              To be a leading technical school producing competent, responsible
              and job-ready graduates.
            </p>
          </article>
        </section>

        <section className="page-section">
          <h2>Who we are</h2>
          <p>
            G S Kiziguro St Agathe TSS combines strong academics with workshop
            and laboratory practice. We create a learning environment where
            students develop practical skills, sound character and confidence
            for careers and businesses in Rwanda and beyond.
          </p>
        </section>

        <section className="page-section">
          <h2>Our core values</h2>
          <div className="content-grid three">
            <article className="info-card">
              <h3>Unity</h3>
              <p>We learn, work and grow together as one school community.</p>
            </article>
            <article className="info-card">
              <h3>Discipline</h3>
              <p>We encourage responsibility, respect and consistent effort.</p>
            </article>
            <article className="info-card">
              <h3>Success</h3>
              <p>We pursue excellent results through knowledge and practice.</p>
            </article>
          </div>
        </section>

        <div className="page-actions">
          <Link className="page-button" to="/academics">Explore academics</Link>
          <Link className="page-button secondary" to="/admission">View admission steps</Link>
        </div>
      </div>
    </main>
  );
}