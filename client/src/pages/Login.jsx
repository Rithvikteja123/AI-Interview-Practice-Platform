import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle, CheckCircle2, Briefcase, GraduationCap, Code2, Video, ShieldCheck, Cpu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import Logo from '../components/common/Logo';

const ROLES = [
  {
    id: 'interviewer',
    label: 'Interviewer',
    icon: Briefcase,
    sub: 'Host & evaluate candidates',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    accent: '#6366f1',
  },
  {
    id: 'candidate',
    label: 'Student',
    icon: GraduationCap,
    sub: 'Join sessions & practice',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
    accent: '#0ea5e9',
  },
];

export default function Login() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [selectedRole, setSelectedRole] = useState('candidate');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(location.state?.successMsg || '');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errParam = params.get('error');
    if (errParam === 'google_failed') {
      setError('Google Sign-In failed or OAuth credentials are not configured. Please sign in with email and password.');
    } else if (errParam === 'session_expired') {
      setError('Your session has expired or authentication is required. Please sign in to continue.');
    }
  }, []);

  const activeRole = ROLES.find(r => r.id === selectedRole) || ROLES[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.login(email, password);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = authAPI.googleAuthUrl(selectedRole);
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
              Real-Time Technical Interview Platform
            </div>

            <h1 className="showcase-title">
              Where LeetCode meets Zoom. <br />
              <span className="gradient-text">Built for modern tech hiring.</span>
            </h1>

            <p className="showcase-sub">
              Conduct high-fidelity coding interviews with collaborative Monaco editor, WebRTC HD video, AI interviewer copilot, and automated integrity monitoring.
            </p>
          </div>

          {/* Interactive Graphic Card */}
          <div className="showcase-card glass">
            <div className="showcase-card__header">
              <div className="showcase-card__dots">
                <span className="dot dot--red" />
                <span className="dot dot--yellow" />
                <span className="dot dot--green" />
              </div>
              <div className="showcase-card__tab">
                <Code2 size={13} color="#6366f1" />
                solution.js
              </div>
              <span className="showcase-card__tag">● Live Session</span>
            </div>

            <div className="showcase-card__code">
              <span className="code-kw">function</span> <span className="code-fn">twoSum</span>(nums, target) &#123;<br />
              &nbsp;&nbsp;<span className="code-kw">const</span> map = <span className="code-kw">new</span> Map();<br />
              &nbsp;&nbsp;<span className="code-kw">for</span> (<span className="code-kw">let</span> i = 0; i &lt; nums.length; i++) &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-kw">const</span> diff = target - nums[i];<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-kw">if</span> (map.has(diff)) <span className="code-kw">return</span> [map.get(diff), i];<br />
              &nbsp;&nbsp;&nbsp;&nbsp;map.set(nums[i], i);<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </div>

            <div className="showcase-card__footer">
              <div className="showcase-pill showcase-pill--pass">
                <CheckCircle2 size={13} /> All Test Cases Passed (12/12)
              </div>
              <div className="showcase-video-mini">
                <Video size={13} color="#14b8a6" /> 2 Connected
              </div>
            </div>
          </div>

          {/* Feature Bullets */}
          <div className="showcase-features">
            <div className="showcase-feature-item">
              <Code2 size={18} color="#6366f1" />
              <span>Monaco Collaborative Editor</span>
            </div>
            <div className="showcase-feature-item">
              <Video size={18} color="#0ea5e9" />
              <span>HD WebRTC Video & Audio</span>
            </div>
            <div className="showcase-feature-item">
              <Cpu size={18} color="#8b5cf6" />
              <span>AI Copilot & Questions</span>
            </div>
            <div className="showcase-feature-item">
              <ShieldCheck size={18} color="#14b8a6" />
              <span>Trust & Focus Analytics</span>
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
            <h2 className="auth-form-title">Welcome back</h2>
            <p className="auth-form-sub">Sign in to your AceMock account</p>
          </div>

          {/* Role Tabs */}
          <div className="role-tabs">
            {ROLES.map(role => {
              const Icon = role.icon;
              const isActive = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  id={`tab-${role.id}`}
                  className={`role-tab ${isActive ? 'active' : ''}`}
                  style={isActive ? { '--tab-accent': role.accent, borderColor: role.accent } : {}}
                  onClick={() => setSelectedRole(role.id)}
                  aria-pressed={isActive}
                >
                  <span className="role-tab__icon" style={isActive ? { background: role.gradient } : {}}>
                    <Icon size={16} />
                  </span>
                  <span className="role-tab__text">
                    <span className="role-tab__label">{role.label}</span>
                    <span className="role-tab__sub">{role.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Success Banner */}
          {success && (
            <div className="auth-success" role="status" style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.3)', color: '#22c55e', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Google Button */}
          <button
            id="btn-google-login"
            onClick={handleGoogleLogin}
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

          <div className="auth-divider"><span>or sign in with email</span></div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} noValidate className="auth-form-element">
            <div className="auth-field">
              <label htmlFor="login-email">Email Address</label>
              <div className="auth-field__input-wrap">
                <Mail size={16} className="auth-field__icon" />
                <input
                  id="login-email"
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
              <div className="auth-field__header">
                <label htmlFor="login-password">Password</label>
              </div>
              <div className="auth-field__input-wrap">
                <Lock size={16} className="auth-field__icon" />
                <input
                  id="login-password"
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
              id="btn-login-submit"
              disabled={loading}
              className="gradient-btn auth-submit-btn"
              style={{ background: activeRole.gradient }}
            >
              <LogIn size={16} />
              {loading ? 'Signing in…' : `Sign In as ${activeRole.label}`}
            </button>
          </form>

          <div className="auth-form-footer">
            <span>Don't have an account?</span>
            <Link to="/register" className="auth-switch-link">Create an account →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
