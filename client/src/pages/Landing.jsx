import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2, Users, Activity, Play, Mic, BarChart3,
  ChevronRight, ArrowRight, Shield, Clock
} from 'lucide-react';

const FEATURES = [
  { icon: Activity, color: '#14b8a6', title: 'Focus Score',         desc: 'Real-time attention tracking — tab switches, idle time, and camera state computed into a live trust percentage.' },
  { icon: Play,     color: '#6366f1', title: 'Interview Replay',    desc: 'Scrub through code snapshots, chat, and events after the session. Full timeline built into every room.' },
  { icon: Mic,      color: '#d946ef', title: 'Voice Activity',      desc: "When you speak, your avatar pulses. Like Discord but for interviews — presence you can actually see." },
  { icon: BarChart3,color: '#f59e0b', title: 'Live Event Feed',     desc: 'Every action logged. Joins, tab switches, mic mutes, messages — a vertical timeline in real time.' },
];

const STATS = [
  { icon: Users,    value: 'Multi-user', label: 'Live rooms'  },
  { icon: Code2,    value: 'Monaco',     label: 'Editor'      },
  { icon: Activity, value: 'Focus',      label: 'Score'       },
  { icon: Clock,    value: 'Replay',     label: 'Timeline'    },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-root">
      <div className="landing-orb landing-orb--1" aria-hidden="true" />
      <div className="landing-orb landing-orb--2" aria-hidden="true" />
      <div className="landing-orb landing-orb--3" aria-hidden="true" />

      {/* ── Nav ───────────────────────────────────── */}
      <nav className="landing-nav" aria-label="Main navigation">
        <div className="landing-nav__logo">
          <div className="landing-logo-icon"><img src="/acemock-logo.png" alt="AceMock Logo" /></div>
          <span className="navbar-wordmark">AceMock</span>
        </div>
        <div className="landing-nav__links">
          <a href="#features" className="landing-nav__link">Features</a>
        </div>
        <div className="landing-nav__cta">
          <button onClick={() => navigate('/login')}    className="secondary-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Sign In</button>
          <button onClick={() => navigate('/register')} className="gradient-btn"  style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>Get Started</button>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────── */}
      <section className="landing-hero" aria-labelledby="hero-headline">
        <div className="landing-hero__badge">
          <span className="badge-dot" />
          Built for engineers who want to ace every interview
        </div>

        <h1 id="hero-headline" className="landing-hero__title">
          Ace Every<br />Interview.
        </h1>

        <p className="landing-hero__subtitle">
          Real-time coding interviews with collaborative editor,
          WebRTC video, focus monitoring, and session replay.
          No plugins. No setup. Just code.
        </p>

        <div className="landing-hero__actions">
          <button
            id="hero-get-started"
            onClick={() => navigate('/register')}
            className="gradient-btn"
            style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}
          >
            Start for Free <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="hero-ghost-btn"
          >
            Sign In <ChevronRight size={16} />
          </button>
        </div>

        <div className="landing-hero__stats">
          {STATS.map(s => (
            <div key={s.label} className="hero-stat">
              <s.icon size={16} color="var(--primary)" />
              <span className="hero-stat__value">{s.value}</span>
              <span className="hero-stat__label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────── */}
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
          {FEATURES.map(f => (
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

      {/* ── CTA Banner ────────────────────────────── */}
      <section className="landing-cta-banner">
        <div className="landing-cta-banner__content">
          <h2>Ready to run better interviews?</h2>
          <p>Join candidates and interviewers already using AceMock.</p>
          <button
            onClick={() => navigate('/register')}
            className="gradient-btn"
            style={{ padding: '0.875rem 2.5rem', fontSize: '1rem' }}
          >
            Create Free Account <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────── */}
      <footer className="landing-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="landing-logo-icon" style={{ width: 28, height: 28 }}><img src="/acemock-logo.png" alt="AceMock Logo" /></div>
          <span className="navbar-wordmark" style={{ fontSize: '1rem' }}>AceMock</span>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© 2026 · Built to be sold, not shown</span>
      </footer>
    </div>
  );
}
