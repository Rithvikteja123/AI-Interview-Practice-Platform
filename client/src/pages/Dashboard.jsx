import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, LogIn, BarChart3, Clock, Award, Code2,
  TrendingUp, ChevronRight, Zap, Briefcase, GraduationCap, FileCheck
} from 'lucide-react';
import AppLayout      from '../components/layout/AppLayout';
import { useAuth }    from '../context/AuthContext';
import { roomsAPI }   from '../services/api';

const trustScore = (s) =>
  Math.max(0, 100 - (s.tabSwitchCount || 0) * 5 - (s.cameraDisabledCount || 0) * 3);

const fmtDuration = (secs) => {
  if (!secs) return '—';
  const m = Math.floor(secs / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

const topLanguage = (sessions) => {
  if (!sessions.length) return '—';
  const freq = {};
  sessions.forEach(s => {
    const lang = s.room?.language || 'javascript';
    freq[lang] = (freq[lang] || 0) + 1;
  });
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
};

export default function Dashboard() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const isInterviewer = user?.role === 'interviewer';

  useEffect(() => {
    roomsAPI.mySessions()
      .then(data => setSessions(data.sessions || []))
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, []);

  const totalInterviews  = sessions.length;
  const hoursPracticed   = Math.round(sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 3600 * 10) / 10;
  const avgTrust         = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + trustScore(s), 0) / sessions.length)
    : 0;
  const lang             = topLanguage(sessions);
  const recentSessions   = sessions.slice(0, 5);

  // Role-customized statistics
  const STATS = isInterviewer
    ? [
        { icon: BarChart3,  color: '#6366f1', label: 'Interviews Conducted', value: totalInterviews },
        { icon: FileCheck,  color: '#8b5cf6', label: 'Reports & Evaluated',  value: totalInterviews },
        { icon: Award,      color: '#14b8a6', label: 'Avg Candidate Trust',  value: avgTrust ? `${avgTrust}%` : '—' },
        { icon: Code2,      color: '#d946ef', label: 'Top Tech Stack',       value: lang },
      ]
    : [
        { icon: BarChart3,  color: '#0ea5e9', label: 'Sessions Joined',      value: totalInterviews },
        { icon: Clock,      color: '#14b8a6', label: 'Practice Time',         value: `${hoursPracticed}h` },
        { icon: Award,      color: '#f59e0b', label: 'Avg Focus Score',       value: avgTrust ? `${avgTrust}%` : '—' },
        { icon: Code2,      color: '#6366f1', label: 'Top Language',          value: lang },
      ];

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <AppLayout>
      <div className="page-content">
        {/* ── Header ── */}
        <div className="page-header">
          <div className="page-header__left">
            <div className="dashboard-avatar">
              {user?.profileImage
                ? <img src={user.profileImage} alt={user.name} />
                : <span>{initials}</span>}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h1 className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: isInterviewer ? 'rgba(139,92,246,0.15)' : 'rgba(14,165,233,0.15)',
                    color: isInterviewer ? '#8b5cf6' : '#0ea5e9',
                    border: `1px solid ${isInterviewer ? 'rgba(139,92,246,0.3)' : 'rgba(14,165,233,0.3)'}`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  {isInterviewer ? <Briefcase size={12} /> : <GraduationCap size={12} />}
                  {isInterviewer ? 'Interviewer' : 'Student'}
                </span>
              </div>
              <p className="page-subtitle">
                {isInterviewer
                  ? 'Manage candidate interviews, evaluate code, and review AI reports'
                  : 'Join interview sessions, solve coding problems, and track performance'}
              </p>
            </div>
          </div>

          <div className="page-header__actions">
            {isInterviewer ? (
              <button
                id="dashboard-create-btn"
                onClick={() => navigate('/create')}
                className="gradient-btn"
              >
                <Plus size={16} /> Create Interview Session
              </button>
            ) : (
              <button
                id="dashboard-join-btn"
                onClick={() => navigate('/join')}
                className="gradient-btn"
                style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' }}
              >
                <LogIn size={16} /> Join Interview Room
              </button>
            )}
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="stats-grid">
          {STATS.map(s => (
            <div key={s.label} className="stat-card glass">
              <div className="stat-card__icon" style={{ background: `${s.color}18`, border: `1px solid ${s.color}33` }}>
                <s.icon size={20} color={s.color} />
              </div>
              <div>
                <div className="stat-card__value">{loading ? '—' : s.value}</div>
                <div className="stat-card__label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Quick Actions ── */}
        <div className="dashboard-quick-actions">
          {isInterviewer ? (
            <>
              <button
                className="quick-action-card glass"
                onClick={() => navigate('/create')}
              >
                <div className="quick-action-card__icon" style={{ background: '#6366f118', border: '1px solid #6366f133' }}>
                  <Zap size={22} color="#6366f1" />
                </div>
                <div>
                  <div className="quick-action-card__title">Create Interview</div>
                  <div className="quick-action-card__sub">Configure language, problem & duration</div>
                </div>
                <ChevronRight size={18} className="quick-action-card__arrow" />
              </button>
              <button
                className="quick-action-card glass"
                onClick={() => navigate('/sessions')}
              >
                <div className="quick-action-card__icon" style={{ background: '#8b5cf618', border: '1px solid #8b5cf633' }}>
                  <TrendingUp size={22} color="#8b5cf6" />
                </div>
                <div>
                  <div className="quick-action-card__title">Candidate Evaluation Reports</div>
                  <div className="quick-action-card__sub">Review AI reports, code replay & scores</div>
                </div>
                <ChevronRight size={18} className="quick-action-card__arrow" />
              </button>
              <button
                className="quick-action-card glass"
                onClick={() => navigate('/join')}
              >
                <div className="quick-action-card__icon" style={{ background: '#14b8a618', border: '1px solid #14b8a633' }}>
                  <LogIn size={22} color="#14b8a6" />
                </div>
                <div>
                  <div className="quick-action-card__title">Join via Code</div>
                  <div className="quick-action-card__sub">Enter existing session code</div>
                </div>
                <ChevronRight size={18} className="quick-action-card__arrow" />
              </button>
            </>
          ) : (
            <>
              <button
                className="quick-action-card glass"
                onClick={() => navigate('/join')}
              >
                <div className="quick-action-card__icon" style={{ background: '#0ea5e918', border: '1px solid #0ea5e933' }}>
                  <LogIn size={22} color="#0ea5e9" />
                </div>
                <div>
                  <div className="quick-action-card__title">Join Interview Room</div>
                  <div className="quick-action-card__sub">Enter passcode or room code</div>
                </div>
                <ChevronRight size={18} className="quick-action-card__arrow" />
              </button>
              <button
                className="quick-action-card glass"
                onClick={() => navigate('/sessions')}
              >
                <div className="quick-action-card__icon" style={{ background: '#14b8a618', border: '1px solid #14b8a633' }}>
                  <TrendingUp size={22} color="#14b8a6" />
                </div>
                <div>
                  <div className="quick-action-card__title">My Practice History</div>
                  <div className="quick-action-card__sub">Review past solved problems & feedback</div>
                </div>
                <ChevronRight size={18} className="quick-action-card__arrow" />
              </button>
            </>
          )}
        </div>

        {/* ── Recent Sessions ── */}
        <div className="dashboard-section">
          <div className="dashboard-section__header">
            <h2 className="dashboard-section__title">
              {isInterviewer ? 'Recent Conducted Interviews' : 'Recent Joined Sessions'}
            </h2>
            {sessions.length > 0 && (
              <button onClick={() => navigate('/sessions')} className="text-link">
                View all <ChevronRight size={14} />
              </button>
            )}
          </div>

          {loading ? (
            <div className="empty-state"><div className="spinner" /></div>
          ) : recentSessions.length === 0 ? (
            <div className="empty-state glass">
              <BarChart3 size={40} color="var(--text-muted)" />
              <p>No sessions yet. {isInterviewer ? 'Create your first interview!' : 'Join an interview room!'}</p>
              <button
                onClick={() => navigate(isInterviewer ? '/create' : '/join')}
                className="gradient-btn"
                style={{ marginTop: '0.5rem' }}
              >
                {isInterviewer ? <Plus size={14} /> : <LogIn size={14} />}
                {isInterviewer ? 'Create Interview' : 'Join Room'}
              </button>
            </div>
          ) : (
            <div className="sessions-list">
              {recentSessions.map(s => {
                const score = trustScore(s);
                const lang  = s.room?.language || 'javascript';
                const title = s.room?.title || `${lang.charAt(0).toUpperCase() + lang.slice(1)} Session`;
                return (
                  <div key={s._id} className="session-row glass">
                    <div className="session-row__info">
                      <span className="session-row__title">{title}</span>
                      <span className="session-row__meta">
                        {fmtDuration(s.duration)} · {lang} · {s.room?.difficulty || 'medium'}
                      </span>
                    </div>
                    <div className="session-row__trust" style={{ color: score >= 70 ? '#14b8a6' : score >= 40 ? '#f59e0b' : '#ef4444' }}>
                      {isInterviewer ? 'Candidate Trust' : 'Focus Score'} {score}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
