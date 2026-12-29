import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import schoolGate from '../assets/school_gate.jpg';
import logo from '../assets/logo.jpeg';
import './Login.css';

const LOGIN_API_URL = 'http://localhost:5000/api/auth/login';

export function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setStatus('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    const username = form.username.trim();
    if (!username) {
      nextErrors.username = 'Enter your email, phone number, or SDMS code.';
    } else {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
      const isPhone = /^\+?[0-9][0-9\s()-]{7,19}$/.test(username);
      const isSdmsCode = /^SDMS[-\s]?[A-Z0-9][A-Z0-9/-]{3,}$/i.test(username);

      if (!isEmail && !isPhone && !isSdmsCode) {
        nextErrors.username = 'Enter a valid email, phone number, or SDMS code.';
      }
    }

    if (!form.password) {
      nextErrors.password = 'Enter your password.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setStatus('');

    try {
      const response = await fetch(LOGIN_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.username.trim(),
          password: form.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to sign in.');
      }

      setStatus(data.message || 'Login successful.');
      const role = data.role || data.user?.role;
      const normalizedRole = String(role || '').trim().toLowerCase();
      const roleRoutes = {
        bursar: '/dashboard/bursar',
        dos: '/dashboard/dos',
        dod: '/dashboard/dod',
        student: '/dashboard/student',
        parent: '/dashboard/parent',
        teacher: '/dashboard/teacher',
        admin: '/dashboard/admin',
      };

      if (!roleRoutes[normalizedRole]) {
        throw new Error(`Your account role "${role || 'Unknown'}" is not authorized to access the dashboard.`);
      }

      const authenticatedUser = data.user || data;
      if (form.remember) {
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('authenticatedUser');
        if (data.token) localStorage.setItem('authToken', data.token);
        localStorage.setItem('authenticatedUser', JSON.stringify(authenticatedUser));
      } else {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authenticatedUser');
        if (data.token) sessionStorage.setItem('authToken', data.token);
        sessionStorage.setItem('authenticatedUser', JSON.stringify(authenticatedUser));
      }

      navigate(roleRoutes[normalizedRole], {
        replace: true,
        state: { user: authenticatedUser, role: role },
      });
    } catch (error) {
      setStatus(
        error.message === 'Failed to fetch'
          ? 'Cannot reach the login server. Confirm the API is running at http://localhost:5000.'
          : error.message,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="login-page"
      style={{ '--login-background': `url(${schoolGate})` }}
    >
      <div className="login-overlay" />
      <section className="login-card" aria-labelledby="login-title">
        <Link to="/" className="login-brand" aria-label="Go to G S Kiziguro TSS home page">
          <img src={logo} alt="" />
          <div>
            <strong>G S Kiziguro TSS</strong>
            <span>School Portal</span>
          </div>
        </Link>

        <div className="login-heading">
          <p>Welcome back</p>
          <h1 id="login-title">Sign in to your account</h1>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="Email, phone number, or SDMS code"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'login-username-error' : 'login-username-help'}
            />
            <span id="login-username-help" className="login-helper">Use your email, phone number, or SDMS code.</span>
            {errors.username && <span id="login-username-error" className="login-error">{errors.username}</span>}
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label htmlFor="login-password">Password</label>
              <button type="button" className="login-forgot" onClick={() => setStatus('Please contact the school administration to reset your password.')}>
                Forgot password?
              </button>
            </div>
            <div className="password-wrap">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <span id="login-password-error" className="login-error">{errors.password}</span>}
          </div>

          <label className="remember-option">
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            <span>Remember me on this device</span>
          </label>

          {status && <div className="login-status" role="status">{status}</div>}

          <button type="submit" className="login-submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="login-help">
          Need an account? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
