import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

export function Events() {
  return (
    <main className="page">
      <section className="page-hero">
        <h1>News and Events</h1>
        <p>Announcements and highlights from the G S Kiziguro TSS community.</p>
      </section>
      <div className="page-content">
        <section className="page-section">
          <h2>Latest announcements</h2>
          <div className="content-grid three">
            <article className="info-card">
              <span className="tag">Announcement</span>
              <h3>Applications are open</h3>
              <p>
                Applications for the new academic year are received through the
                school office and official email contact.
              </p>
            </article>
            <article className="info-card">
              <span className="tag">Students</span>
              <h3>Technical project showcases</h3>
              <p>
                Students demonstrate practical work developed in workshops,
                laboratories and classroom projects.
              </p>
            </article>
            <article className="info-card">
              <span className="tag">Community</span>
              <h3>School community activities</h3>
              <p>
                The school participates in community service and local activities
                that support responsible citizenship.
              </p>
            </article>
          </div>
        </section>

        <section className="page-section">
          <h2>Stay informed</h2>
          <div className="info-card accent-card">
            <p>
              Upcoming dates, public ceremonies and term activities are announced
              through the school office. Contact us for the latest information.
            </p>
            <div className="page-actions">
              <Link className="page-button" to="/contact">Contact the school</Link>
              <Link className="page-button secondary" to="/admission">Admission information</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
