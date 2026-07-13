import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2, Users, LogIn, Plus, ArrowRight,
  Mic, BarChart3, Play, ChevronRight,
  Activity, Shield, Clock
} from 'lucide-react';

// AceMock logo — circular AM monogram
const AceMockLogo = ({ size = 32, className = '' }) => (
  <img
    src="/acemock-logo.png"
    alt="AceMock"
    width={size}
    height={size}
    className={`acemock-logo-img ${className}`}
  />
);

// ─────────────────────────────────────────────────────────────
// Home  (Step 3.5 — upgraded landing page)
// Split into:
//  1. Hero section (product personality: Linear + Raycast feel)
//  2. Feature highlights (Focus Score, Replay, Voice Activity, Events)
//  3. Auth / Room card (all existing logic preserved)
// ─────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon:  Activity,
    color: '#14b8a6',
    title: 'Focus Score',
    desc:  'Real-time attention tracking. Tab switches, idle time, camera state — all computed into a live percentage.',
  },
  {
    icon:  Play,
    color: '#6366f1',
    title: 'Interview Replay',
    desc:  'Scrub through code snapshots, chat, and events after the session. Timeline built into every room.',
  },
  {
    icon:  Mic,
    color: '#d946ef',
    title: 'Voice Activity Glow',
    desc:  "When you speak, your avatar pulses. Like Discord — but for interviews. Presence you can see.",
  },
  {
    icon:  BarChart3,
    color: '#f59e0b',
    title: 'Live Event Feed',
    desc:  'Every action logged. Joins, tab switches, mic mutes, messages. A vertical timeline in real time.',
  },
];

const Home = () => {
  const navigate = useNavigate();

  // Auth state
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [user,       setUser]       = useState(null);

  // Form states
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [name,     setName]     = useState('');
  const [role,     setRole]     = useState('candidate');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  // Room state
  const [roomCode, setRoomCode] = useState('');

  const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const endpoint = isLoginTab ? '/api/auth/login' : '/api/auth/register';
    const payload  = isLoginTab
      ? { email, password }
      : { name, email, password, role };
    try {
      const res  = await fetch(`${API_URL}${endpoint}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Authentication failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      setUser(data.user);
      setEmail(''); setPassword(''); setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const googleBtnRef = useRef(null);

  const handleGoogleCredentialResponse = async (response) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: response.credential }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Google authentication failed');
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Render the Google Sign-In button using the JS API (not HTML attributes)
  // This avoids the race condition that makes the HTML-attribute approach fail in React.
  useEffect(() => {
    if (user) return; // Already logged in, don't show button
    
    const GOOGLE_CLIENT_ID = '614071237910-43jnr2jgdm12qudr60g9lu5ll8b727hj.apps.googleusercontent.com';
    
    const initGoogleSignIn = () => {
      if (!window.google || !googleBtnRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          type: 'standard',
          shape: 'rectangular',
          theme: 'outline',
          text: 'signin_with',
          size: 'large',
          logo_alignment: 'left',
          width: 320,
        });
      } catch (err) {
        console.warn('Google Sign-In init error:', err);
      }
    };

    // If the script is already loaded, wait one tick for DOM ref to attach, then init
    if (window.google) {
      const timer = setTimeout(initGoogleSignIn, 100);
      return () => clearTimeout(timer);
    } else {
      // Otherwise wait for the script to finish loading
      const script = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (script) {
        script.addEventListener('load', initGoogleSignIn);
        return () => script.removeEventListener('load', initGoogleSignIn);
      }
    }
  }, [user]); // Re-run when user state changes (logout re-shows button)

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setError('');
  };

  const handleCreateRoom = async () => {
    setError(''); setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res  = await fetch(`${API_URL}/api/rooms/create`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to create room');
      navigate(`/room/${data.room.roomCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    setError(''); setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res  = await fetch(`${API_URL}/api/rooms/join`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ roomCode: roomCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to join room');
      navigate(`/room/${data.room.roomCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-root">
      {/* ── Ambient background orbs ── */}
      <div className="landing-orb landing-orb--1" aria-hidden="true" />
      <div className="landing-orb landing-orb--2" aria-hidden="true" />
      <div className="landing-orb landing-orb--3" aria-hidden="true" />

      {/* ── Top Nav ── */}
      <nav className="landing-nav" aria-label="Main navigation">
        <div className="landing-nav__logo">
          <AceMockLogo size={36} />
          <span className="navbar-wordmark">AceMock</span>
        </div>
        <div className="landing-nav__links">
          <a href="#features" className="landing-nav__link">Features</a>
          <a href="#pricing"  className="landing-nav__link">Pricing</a>
        </div>
        <div className="landing-nav__cta">
          {user ? (
            <button onClick={handleLogout} className="secondary-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              Sign out
            </button>
          ) : (
            <button
              onClick={() => document.getElementById('auth-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="gradient-btn"
              style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
            >
              Get Started
            </button>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="landing-hero" aria-labelledby="hero-headline">
        <div className="landing-hero__badge">
          <span className="badge-dot" />
          Built for engineers who want to ace every interview
        </div>

        <h1 id="hero-headline" className="landing-hero__title">
          Ace Every Interview.
        </h1>

        <p className="landing-hero__subtitle">
          Real-time coding interviews with AI monitoring, collaborative editor,
          video calls and instant feedback.
        </p>

        <div className="landing-hero__actions">
          {user ? (
            <button
              id="hero-create-room"
              onClick={handleCreateRoom}
              className="gradient-btn"
              style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}
            >
              <Plus size={18} />
              Create Interview Room
            </button>
          ) : (
            <button
              id="hero-get-started"
              onClick={() => document.getElementById('auth-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="gradient-btn"
              style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}
            >
              Start for Free →
            </button>
          )}
          <a href="#features" className="hero-ghost-btn">
            See how it works <ChevronRight size={16} />
          </a>
        </div>

        {/* Stats bar */}
        <div className="landing-hero__stats">
          {[
            { icon: Users,    value: 'Multi-user', label: 'Live rooms' },
            { icon: Code2,    value: 'Monaco',     label: 'Editor' },
            { icon: Activity, value: 'Focus',      label: 'Score' },
            { icon: Clock,    value: 'Replay',     label: 'Timeline' },
          ].map(stat => (
            <div key={stat.label} className="hero-stat">
              <stat.icon size={16} color="var(--primary)" />
              <span className="hero-stat__value">{stat.value}</span>
              <span className="hero-stat__label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="landing-features" aria-labelledby="features-title">
        <div className="landing-section-header">
          <span className="landing-section-tag">Features</span>
          <h2 id="features-title" className="landing-section-title">
            Everything. Built in. No plugins.
          </h2>
          <p className="landing-section-sub">
            What took HackerRank 10 years, AceMock ships on day one.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card glass">
              <div className="feature-card__icon" style={{ background: `${f.color}18`, border: `1px solid ${f.color}33` }}>
                <f.icon size={20} color={f.color} />
              </div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Auth / Room Card ── */}
      <section id="auth-card" className="landing-auth-section" aria-labelledby="auth-title">
        <div className="auth-card glass">
          <div className="auth-card__logo">
            <AceMockLogo size={64} />
            <span id="auth-title" className="navbar-wordmark" style={{ fontSize: '1.6rem' }}>AceMock</span>
          </div>

          {/* Error banner */}
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {!user ? (
            <form onSubmit={handleAuth} noValidate>
              {/* Tabs */}
              <div className="lobby-tabs">
                <button
                  type="button"
                  id="tab-signin"
                  className={`lobby-tab ${isLoginTab ? 'active' : ''}`}
                  onClick={() => { setIsLoginTab(true); setError(''); }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  id="tab-signup"
                  className={`lobby-tab ${!isLoginTab ? 'active' : ''}`}
                  onClick={() => { setIsLoginTab(false); setError(''); }}
                >
                  Sign Up
                </button>
              </div>

              {/* Fields */}
              {!isLoginTab && (
                <div className="lobby-form-group">
                  <label htmlFor="input-name">Full Name</label>
                  <input
                    id="input-name"
                    type="text"
                    required
                    placeholder="Jane Doe"
                    className="input-field"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="lobby-form-group" style={{ marginTop: '0.75rem' }}>
                <label htmlFor="input-email">Email</label>
                <input
                  id="input-email"
                  type="email"
                  required
                  placeholder="jane@company.com"
                  className="input-field"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div className="lobby-form-group" style={{ marginTop: '0.75rem' }}>
                <label htmlFor="input-password">Password</label>
                <input
                  id="input-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="input-field"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              {!isLoginTab && (
                <div className="lobby-form-group" style={{ marginTop: '0.75rem' }}>
                  <label style={{ marginBottom: '0.5rem', display: 'block' }}>Choose Role</label>
                  <div className="role-selector">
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
              )}

              <button
                type="submit"
                id="btn-auth-submit"
                disabled={loading}
                className="gradient-btn"
                style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
              >
                <LogIn size={16} />
                {loading ? 'Processing…' : isLoginTab ? 'Sign In' : 'Create Account'}
              </button>

              <div className="lobby-divider" style={{ margin: '1.25rem 0', textAlign: 'center' }}>OR</div>
              <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                {/* Google Sign-In button rendered via JS API */}
                <div ref={googleBtnRef} id="google-signin-btn"></div>
              </div>
            </form>
          ) : (
            /* ── Logged-in Room Flow ── */
            <div>
              <div className="auth-welcome">
                <div className="auth-welcome__avatar">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem' }}>Welcome back, {user.name}</p>
                  <span className={`status-badge ${user.role === 'interviewer' ? 'active' : 'waiting'}`}>
                    <Shield size={10} /> {user.role}
                  </span>
                </div>
              </div>

              <button
                id="btn-create-room"
                onClick={handleCreateRoom}
                disabled={loading}
                className="gradient-btn"
                style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}
              >
                <Plus size={16} />
                {loading ? 'Creating room…' : 'Create New Interview'}
              </button>

              <div className="lobby-divider">OR</div>

              <form onSubmit={handleJoinRoom} style={{ marginTop: '1rem' }}>
                <div className="lobby-form-group" style={{ marginBottom: '0.75rem' }}>
                  <input
                    id="input-room-code"
                    type="text"
                    required
                    placeholder="Enter Room Code  (e.g. X7DF82)"
                    className="input-field"
                    style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '2px', fontSize: '1rem' }}
                    value={roomCode}
                    onChange={e => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                  />
                </div>
                <button
                  type="submit"
                  id="btn-join-room"
                  disabled={loading || !roomCode}
                  className="secondary-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Join Interview Room
                  <ArrowRight size={16} />
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button
                  id="btn-logout"
                  onClick={handleLogout}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AceMockLogo size={28} />
          <span className="navbar-wordmark" style={{ fontSize: '1rem' }}>AceMock</span>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© 2026 · Built to be sold, not shown</span>
      </footer>
    </div>
  );
};

export default Home;
