import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import schoolGate from '../assets/school_gate.jpg';
import logo from '../assets/logo.jpeg';
import './Signup.css';

const SIGNUP_API_URL = 'http://localhost:5000/api/auth/signup';

export function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Student',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setStatus({ type: '', message: '' });
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) nextErrors.fullName = 'Enter your full name.';
    if (!form.phoneNumber.trim()) {
      nextErrors.phoneNumber = 'Enter your phone number.';
    } else if (!/^\+?[0-9][0-9\s()-]{7,19}$/.test(form.phoneNumber)) {
      nextErrors.phoneNumber = 'Enter a valid phone number.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Create a password.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setStatus({ type: '', message: '' });

    const payload = {
      fullName: form.fullName.trim(),
      phoneNumber: form.phoneNumber.replace(/[\s()-]/g, ''),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    };

    try {
      const response = await fetch(SIGNUP_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Registration could not be completed.');
      }

      setStatus({
        type: 'success',
        message: data.message || 'Account created successfully. Your account is pending approval.',
      });
      setForm({
        fullName: '',
        phoneNumber: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Student',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message === 'Failed to fetch'
          ? 'Cannot reach the registration server. Confirm the API is running at http://localhost:5000.'
          : error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="signup-page" style={{ '--signup-background': `url(${schoolGate})` }}>
      <div className="signup-overlay" />
      <section className="signup-card" aria-labelledby="signup-title">
        <Link to="/" className="signup-brand" aria-label="Go to G S Kiziguro TSS home page">
          <img src={logo} alt="" />
          <div>
            <strong>G S Kiziguro TSS</strong>
            <span>School Portal</span>
          </div>
        </Link>

        <div className="signup-heading">
          <p>Create account</p>
          <h1 id="signup-title">Join the school portal</h1>
        </div>

        <form className="signup-form" onSubmit={handleSubmit} noValidate>
          <div className="signup-field">
            <label htmlFor="fullName">Full name</label>
            <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Enter your full name" autoComplete="name" aria-invalid={Boolean(errors.fullName)} />
            {errors.fullName && <span className="signup-error">{errors.fullName}</span>}
          </div>

          <div className="signup-row">
            <div className="signup-field">
              <label htmlFor="phoneNumber">Phone number</label>
              <input id="phoneNumber" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} placeholder="0783857288" autoComplete="tel" aria-invalid={Boolean(errors.phoneNumber)} />
              {errors.phoneNumber && <span className="signup-error">{errors.phoneNumber}</span>}
            </div>

            <div className="signup-field">
              <label htmlFor="signup-email">Email address</label>
              <input id="signup-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} />
              {errors.email && <span className="signup-error">{errors.email}</span>}
            </div>
          </div>

          <div className="signup-field">
            <label htmlFor="signup-role">Account role</label>
            <select id="signup-role" name="role" value={form.role} onChange={handleChange}>
              <option value="Bursar">Bursar</option>
              <option value="DOS">DOS</option>
              <option value="DOD">DOD</option>
              <option value="Student">Student</option>
              <option value="Parent">Parent</option>
              <option value="Teacher">Teacher</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="signup-row">
            <div className="signup-field">
              <label htmlFor="signup-password">Password</label>
              <div className="signup-password-wrap">
                <input id="signup-password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} placeholder="At least 8 characters" autoComplete="new-password" aria-invalid={Boolean(errors.password)} />
                <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <span className="signup-error">{errors.password}</span>}
            </div>

            <div className="signup-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" autoComplete="new-password" aria-invalid={Boolean(errors.confirmPassword)} />
              {errors.confirmPassword && <span className="signup-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          {status.message && (
            <div className={`signup-status ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
              {status.message}
            </div>
          )}

          <button type="submit" className="signup-submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {status.type === 'success' && (
          <button type="button" className="signup-login-link" onClick={() => navigate('/login')}>
            Continue to login
          </button>
        )}

        <p className="signup-help">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
