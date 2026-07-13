import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Code2, AlertCircle } from 'lucide-react';

/**
 * AuthCallback — landing page after Google OAuth redirect.
 * The server redirects here with ?token=JWT&user=JSON
 * We pick them up, store in AuthContext, and go to /dashboard.
 */
export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { login }      = useAuth();
  const navigate       = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const token    = searchParams.get('token');
    const userRaw  = searchParams.get('user');
    const errParam = searchParams.get('error');

    if (errParam) {
      setError('Google sign-in failed. Please try again.');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    if (!token || !userRaw) {
      setError('Missing auth data. Redirecting to login…');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userRaw));
      login(token, user);
      navigate('/dashboard', { replace: true });
    } catch (_) {
      setError('Failed to parse auth data. Redirecting to login…');
      setTimeout(() => navigate('/login'), 3000);
    }
  }, []);

  return (
    <div className="auth-page">
      <div className="auth-page__orb auth-page__orb--1" aria-hidden="true" />
      <div className="auth-page__orb auth-page__orb--2" aria-hidden="true" />

      <div className="auth-page__card glass" style={{ textAlign: 'center', gap: '1.5rem' }}>
        <div className="auth-page__logo">
          <div className="landing-logo-icon"><Code2 size={22} color="white" /></div>
          <span className="navbar-wordmark" style={{ fontSize: '1.5rem' }}>AceMock</span>
        </div>

        {error ? (
          <div className="auth-error" role="alert">
            <AlertCircle size={14} />
            {error}
          </div>
        ) : (
          <>
            <div className="spinner" style={{ margin: '0 auto' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Signing you in…
            </p>
          </>
        )}
      </div>
    </div>
  );
}
