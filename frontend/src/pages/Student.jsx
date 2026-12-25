import React from 'react';
import { Link } from 'react-router-dom';
import './Pages.css';

export function Student() {
  return (
    <main className="page">
      <section className="page-hero">
        <h1>Student Life</h1>
        <p>
          Learning continues beyond the classroom through clubs, sport, culture,
          leadership and community service.
        </p>
      </section>
      <div className="page-content">
        <section className="page-section content-grid three">
          <article className="info-card">
            <h2>Clubs and innovation</h2>
            <p>
              Students can explore science, coding, entrepreneurship and language
              activities that turn ideas into practical projects.
            </p>
          </article>
          <article className="info-card">
            <h2>Sports and culture</h2>
            <p>
              Football, volleyball, music, dance and drama encourage teamwork,
              confidence and a healthy school community.
            </p>
          </article>
          <article className="info-card">
            <h2>Community service</h2>
            <p>
              Umuganda, environment projects and outreach activities help students
              contribute positively to the communities around them.
            </p>
          </article>
        </section>

        <section className="page-section">
          <h2>A complete school experience</h2>
          <div className="content-grid two">
            <article className="program-card">
              <h3>Build practical confidence</h3>
              <p>
                Student activities complement technical learning and give learners
                opportunities to communicate, lead and solve problems.
              </p>
            </article>
            <article className="program-card">
              <h3>Grow with discipline</h3>
              <p>
                School routines, teamwork and community participation reinforce
                respect, responsibility and personal development.
              </p>
            </article>
          </div>
        </section>

        <div className="page-actions">
          <Link className="page-button" to="/events">View news and events</Link>
          <Link className="page-button secondary" to="/join">Join the school community</Link>
        </div>
      </div>
    </main>
  );
}