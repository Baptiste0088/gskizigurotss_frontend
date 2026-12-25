import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

const steps = [
  ['Check requirements', 'Confirm your grade level and the technical program you intend to study.'],
  ['Prepare documents', 'Gather your academic results, identification documents and any documents requested by the school.'],
  ['Submit your application', 'Apply through the school office or send an email to the admissions contact.'],
  ['Confirm placement', 'Review the admission decision, complete registration requirements and attend orientation.'],
];

export function Admission() {
  return (
    <main className="page">
      <section className="page-hero">
        <h1>Admission</h1>
        <p>Learn how to apply to G S Kiziguro St Agathe TSS and prepare for the next academic year.</p>
      </section>
      <div className="page-content">
        <section className="page-section admission-layout">
          <div>
            <h2>How to join us</h2>
            {steps.map(([title, description], index) => (
              <article className="step-card" key={title} style={{ marginBottom: '.75rem' }}>
                <h3>{index + 1}. {title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <aside className="admission-summary">
            <h2>Applications</h2>
            <p>
              Admissions information may change for each school year. Contact the
              school office to confirm current requirements, available places and
              registration dates.
            </p>
            <p><strong>Email:</strong></p>
            <p><a href="mailto:gskiziguro@gmail.com">gskiziguro@gmail.com</a></p>
            <p><strong>Address:</strong></p>
            <p>Kiziguro, Gatsibo District, Eastern Province, Rwanda</p>
            <div className="page-actions">
              <a className="page-button" href="mailto:gskiziguro@gmail.com?subject=Admission application">
                Apply by email
              </a>
              <Link className="page-button secondary" to="/academics">Compare programs</Link>
            </div>
          </aside>
        </section>

        <section className="page-section">
          <h2>Before you apply</h2>
          <div className="content-grid three">
            <article className="info-card">
              <h3>Choose a program</h3>
              <p>Review the four technical programs and select the path that matches your interests.</p>
            </article>
            <article className="info-card">
              <h3>Prepare documents</h3>
              <p>Keep academic results and personal identification records organized and available.</p>
            </article>
            <article className="info-card">
              <h3>Ask for guidance</h3>
              <p>Contact the school for application dates and any program-specific requirements.</p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}