import React, { useState } from 'react';
import { AlertBanner } from './Common.jsx';

export default function Login({ apiFetch, alert, setAlert, onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });

  function toggleMode() {
    setAlert(null);
    setIsRegister((prev) => !prev);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setAlert({ type: 'error', text: 'Please enter both email and password.' });
      return;
    }
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      });
      onLoginSuccess(data);
    } catch (error) {
      setAlert({ type: 'error', text: error.message });
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    const { name, email, password } = registerForm;
    if (!name.trim() || !email.trim() || !password.trim()) {
      setAlert({ type: 'error', text: 'Name, email, and password are required.' });
      return;
    }
    if (password.length < 6) {
      setAlert({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password })
      });
      setAlert({
        type: 'success',
        text: data.message || 'Account registered successfully! Please sign in.'
      });
      setLoginForm({ email: email.trim(), password: '' });
      setRegisterForm({ name: '', email: '', password: '' });
      setIsRegister(false);
    } catch (error) {
      setAlert({ type: 'error', text: error.message });
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="blood-drop-badge">+</div>
          <h1>Blood Bank Management</h1>
          <p>{isRegister ? 'Create Admin Account' : 'Admin Portal Sign In'}</p>
        </div>

        <AlertBanner alert={alert} onClose={() => setAlert(null)} />

        {isRegister ? (
          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                minLength={6}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Register Account
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Login to Dashboard
            </button>
          </form>
        )}

        <div className="auth-toggle">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button type="button" className="auth-toggle-btn" onClick={toggleMode}>
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
