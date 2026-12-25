import React, { useState } from 'react';
import './Pages.css';

const SCHOOL_EMAIL = 'gskiziguro@gmail.com';

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Website message from ${form.name}`);
    const body = encodeURIComponent(
      `${form.message}\n\nFrom: ${form.name} (${form.email})`
    );
    window.location.href = `mailto:${SCHOOL_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <main className="page">
      <section className="page-hero">
        <h1>Contact Us</h1>
        <p>Send us a message or use the school contact details below.</p>
      </section>
      <div className="page-content">
        <section className="page-section contact-layout">
          <aside className="contact-details">
            <h2>School office</h2>
            <p>
              <strong>Email</strong><br />
              <a href={`mailto:${SCHOOL_EMAIL}`}>{SCHOOL_EMAIL}</a>
            </p>
            <p>
              <strong>Location</strong><br />
              Kiziguro, Gatsibo District,<br />
              Eastern Province, Rwanda
            </p>
            <p>
              <strong>Admissions</strong><br />
              For application requirements and registration dates, contact the
              school office by email.
            </p>
          </aside>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label>
              Your name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                autoComplete="name"
              />
            </label>
            <label>
              Your email
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Your message
              <textarea
                name="message"
                rows="6"
                value={form.message}
                onChange={handleChange}
                required
              />
            </label>
            <button className="page-button" type="submit">Send message</button>
          </form>
        </section>
      </div>
    </main>
  );
}


