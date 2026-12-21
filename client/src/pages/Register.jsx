import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, AlertCircle, Briefcase, GraduationCap, Code2, Video, ShieldCheck, Cpu, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import Logo from '../components/common/Logo';

const ROLE_CARDS = [
  {
    id: 'interviewer',
    label: 'Interviewer',
    icon: Briefcase,
    description: 'Host interviews, evaluate candidates, and use AI copilot.',
    features: ['Create interview rooms', 'AI question suggestions', 'Candidate evaluation'],
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    accent: '#6366f1',
    border: 'rgba(99,102,241,0.5)',
  },
  {
    id: 'candidate',
    label: 'Student',
    icon: GraduationCap,
    description: 'Join live sessions, solve problems, and track progress.',
    features: ['Join interview rooms', 'Monaco editor & submission', 'Focus & trust score'],
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
    accent: '#0ea5e9',
    border: 'rgba(14,165,233,0.5)',
  },
];

export default function Register() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [role,     setRole]     = useState('candidate');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const activeCard = ROLE_CARDS.find(c => c.id === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.register(name, email, password, role);
      navigate('/login', { state: { successMsg: 'Account created successfully! Please sign in to continue.' } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    window.location.href = authAPI.googleAuthUrl(role);
  };

  return (
    <div className="auth-split-screen">
      {/* ── LEFT PANEL: LeetCode & Zoom Style Showcase ── */}
      <div className="auth-showcase-panel">
        <div className="showcase-glow showcase-glow--1" aria-hidden="true" />
        <div className="showcase-glow showcase-glow--2" aria-hidden="true" />
        <div className="showcase-grid-bg" aria-hidden="true" />

        <div className="showcase-content">
          <div className="showcase-header">
            <Logo size="medium" />
          </div>

          <div className="showcase-hero">
            <div className="showcase-badge">
              <span className="showcase-badge__dot" />
              Join AceMock Today
            </div>

            <h1 className="showcase-title">
              Elevate your technical interviews. <br />
              <span className="gradient-text">Simple. Powerful. Intelligent.</span>
            </h1>

            <p className="showcase-sub">
              Create an account as an Interviewer to host candidate evaluations, or as a Student to practice and build your technical interviewing skills.
            </p>
          </div>

          {/* Interactive Showcase Card */}
          <div className="showcase-card glass">
            <div className="showcase-card__header">
              <div className="showcase-card__dots">
                <span className="dot dot--red" />
                <span className="dot dot--yellow" />
                <span className="dot dot--green" />
              </div>
              <div className="showcase-card__tab">
                <Code2 size={13} color="#6366f1" />
                Interview Room #BQY11Z
              </div>
              <span className="showcase-card__tag">● Active Session</span>
            </div>

            <div className="showcase-card__code">
              <span className="code-kw">class</span> <span className="code-fn">InterviewSession</span> &#123;<br />
              &nbsp;&nbsp;<span className="code-kw">constructor</span>() &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-kw">this</span>.mode = <span className="code-str">"{role === 'interviewer' ? 'Interviewer' : 'Student'}"</span>;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-kw">this</span>.aiCopilot = <span className="code-kw">true</span>;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-kw">this</span>.monacoSync = <span className="code-kw">true</span>;<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </div>

            <div className="showcase-card__footer">
              <div className="showcase-pill showcase-pill--pass">
                <CheckCircle2 size={13} /> Integrated Role Workflows
              </div>
              <div className="showcase-video-mini">
                <Video size={13} color="#14b8a6" /> HD WebRTC
              </div>
            </div>
          </div>

          {/* Feature Bullets */}
          <div className="showcase-features">
            <div className="showcase-feature-item">
              <Code2 size={18} color="#6366f1" />
              <span>Multi-Language Monaco Editor</span>
            </div>
            <div className="showcase-feature-item">
              <Video size={18} color="#0ea5e9" />
              <span>Real-Time Audio & Video</span>
            </div>
            <div className="showcase-feature-item">
              <Cpu size={18} color="#8b5cf6" />
              <span>AI Evaluation & Reports</span>
            </div>
            <div className="showcase-feature-item">
              <ShieldCheck size={18} color="#14b8a6" />
              <span>Trust & Focus Scoring</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL: Clean Screen-Height Auth Form ── */}
      <div className="auth-form-panel">
        <div className="auth-form-container">
          {/* Mobile Logo Header */}
          <div className="mobile-logo-wrap">
            <Logo size="medium" />
          </div>

          <div className="auth-form-header">
            <h2 className="auth-form-title">Create an account</h2>
            <p className="auth-form-sub">Choose your account type to get started</p>
          </div>

          {/* Role Cards */}
          <div className="role-cards-grid">
            {ROLE_CARDS.map(card => {
              const Icon = card.icon;
              const isActive = role === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  id={`role-card-${card.id}`}
                  className={`role-card-item ${isActive ? 'active' : ''}`}
                  style={isActive ? {
                    borderColor: card.border,
                    '--card-gradient': card.gradient,
                    '--card-accent': card.accent,
                  } : {}}
                  onClick={() => setRole(card.id)}
                >
                  <div className="role-card-item__top">
                    <span
                      className="role-card-item__icon"
                      style={{ background: isActive ? card.gradient : 'rgba(255,255,255,0.06)' }}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="role-card-item__info">
                      <span className="role-card-item__label">{card.label}</span>
                      <span className="role-card-item__desc">{card.description}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={15} />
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

          <div className="auth-divider"><span>or register with email</span></div>

          <form onSubmit={handleSubmit} noValidate className="auth-form-element">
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
              <label htmlFor="reg-email">Email Address</label>
              <div className="auth-field__input-wrap">
                <Mail size={16} className="auth-field__icon" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="name@company.com"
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

            <button
              type="submit"
              id="btn-register-submit"
              disabled={loading}
              className="gradient-btn auth-submit-btn"
              style={{ background: activeCard.gradient }}
            >
              <UserPlus size={16} />
              {loading ? 'Creating account…' : `Create ${activeCard.label} Account`}
            </button>
          </form>

          <div className="auth-form-footer">
            <span>Already have an account?</span>
            <Link to="/login" className="auth-switch-link">Sign in →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
