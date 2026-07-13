import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Code2, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function Register() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [role,     setRole]     = useState('candidate');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.register(name, email, password, role);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    window.location.href = authAPI.googleAuthUrl();
  };

  return (
    <div className="auth-page">
      <div className="auth-page__orb auth-page__orb--1" aria-hidden="true" />
      <div className="auth-page__orb auth-page__orb--2" aria-hidden="true" />

      <div className="auth-page__card glass">
        <div className="auth-page__logo">
          <div className="auth-card__logo"><img src="/acemock-logo.png" className="acemock-logo-img" alt="AceMock Logo" /></div>
          <span className="navbar-wordmark" style={{ fontSize: '1.5rem' }}>AceMock</span>
        </div>

        <h1 className="auth-page__title">Create account</h1>
        <p  className="auth-page__sub">Start running better interviews today</p>

        {error && (
          <div className="auth-error" role="alert">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {/* Google Button */}
        <button
          id="btn-google-register"
          onClick={handleGoogleRegister}
          className="google-btn"
          type="button"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
            <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider"><span>or</span></div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="reg-name">Full Name</label>
            <div className="auth-field__input-wrap">
              <User size={16} className="auth-field__icon" />
              <input
                id="reg-name"
                type="text"
                required
                placeholder="Rithvik Teja"
                className="input-field input-field--icon"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-email">Email</label>
            <div className="auth-field__input-wrap">
              <Mail size={16} className="auth-field__icon" />
              <input
                id="reg-email"
                type="email"
                required
                placeholder="jane@company.com"
                className="input-field input-field--icon"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-password">Password</label>
            <div className="auth-field__input-wrap">
              <Lock size={16} className="auth-field__icon" />
              <input
                id="reg-password"
                type="password"
                required
                placeholder="••••••••"
                className="input-field input-field--icon"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Role selector */}
          <div className="auth-field">
            <label>I am a…</label>
            <div className="role-selector" style={{ marginTop: '0.5rem' }}>
              {['candidate', 'interviewer'].map(r => (
                <button
                  key={r}
                  type="button"
                  id={`role-${r}`}
                  className={`role-btn ${role === r ? 'active' : ''}`}
                  onClick={() => setRole(r)}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            id="btn-register-submit"
            disabled={loading}
            className="gradient-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
          >
            <UserPlus size={16} />
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-page__switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-page__switch-link">Sign in →</Link>
        </p>
      </div>
    </div>
  );
}
