import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, CheckCircle, AlertTriangle, BookOpen, List, Award, Code, MessageSquare, Loader2 } from 'lucide-react';
import { aiAPI } from '../../services/api';

export default function AIReportPanel({ sessionId, initialReport = null }) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(initialReport);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!report && sessionId) {
      loadReport(false);
    }
  }, [sessionId]);

  const loadReport = async (regenerate = false) => {
    setLoading(true);
    setError('');
    try {
      const data = await aiAPI.getReport(sessionId, regenerate);
      if (data.success) {
        setReport(data.report);
      } else {
        setError(data.message || 'Failed to fetch AI report');
      }
    } catch (err) {
      setError(err.message || 'Error generating report');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 60) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  if (loading && !report) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem', gap: '1rem', color: 'var(--text-muted)' }}>
        <Loader2 size={36} className="animate-spin text-primary" />
        <span style={{ fontSize: '0.9rem' }}>Analyzing interview events and generating report...</span>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '1rem', borderRadius: '8px', display: 'inline-block', maxWidth: '400px' }}>
          <p style={{ margin: 0, fontWeight: 600 }}>Failed to Load AI Report</p>
          <p style={{ margin: '0.5rem 0 1rem 0', fontSize: '0.85rem' }}>{error}</p>
          <button onClick={() => loadReport(true)} className="secondary-btn" style={{ fontSize: '0.8rem', height: '32px' }}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
        <Sparkles size={32} style={{ color: 'var(--primary)', opacity: 0.6, margin: '0 auto 1rem' }} />
        <h4 style={{ margin: '0 0 0.5rem 0' }}>Generate AI Post-Interview Evaluation</h4>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '450px', margin: '0 auto 1.5rem' }}>
          Get structured feedback, scores, strengths, weaknesses, and language competency suggestions.
        </p>
        <button onClick={() => loadReport(false)} className="gradient-btn" style={{ margin: '0 auto' }}>
          Generate Report
        </button>
      </div>
    );
  }

  const scoreColor = getScoreColor(report.overallScore);

  return (
    <div className="ai-report-panel" style={{ color: 'var(--text)', position: 'relative' }}>
      {loading && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
          zIndex: 10,
          backdropFilter: 'blur(2px)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '1rem 2rem', borderRadius: '8px', border: '1px solid var(--border-glow)' }}>
            <Loader2 size={16} className="animate-spin text-primary" />
            <span>Regenerating...</span>
          </div>
        </div>
      )}

      {/* Header section with score */}
      <div className="glass" style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1.5rem',
        borderRadius: '8px',
        border: '1px solid var(--border-glow)',
        marginBottom: '1rem',
        background: 'rgba(15, 23, 42, 0.4)',
        gap: '1rem'
      }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Sparkles size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>AI Candidate Assessor</h3>
          </div>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            {report.summary}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              border: `4px solid ${scoreColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 800,
              color: scoreColor,
              margin: '0 auto 0.25rem'
            }}>
              {report.overallScore}
            </div>
            <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
              Overall Score
            </div>
          </div>
          
          <button
            onClick={() => loadReport(true)}
            disabled={loading}
            className="secondary-btn"
            style={{
              padding: '6px 12px',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              height: '32px'
            }}
          >
            <RefreshCw size={12} /> Regenerate
          </button>
        </div>
      </div>

      {/* Grid: Strengths & Weaknesses */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
        {/* Strengths */}
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-glow)', background: 'rgba(16, 185, 129, 0.03)' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={16} /> Key Strengths
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {report.strengths.map((str, idx) => (
              <li key={idx} style={{ lineHeight: '1.4' }}>{str}</li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-glow)', background: 'rgba(239, 68, 68, 0.03)' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={16} /> Areas of Improvement
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {report.weaknesses.map((weak, idx) => (
              <li key={idx} style={{ lineHeight: '1.4' }}>{weak}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Assessor Details Sections */}
      <div className="glass" style={{
        padding: '1.25rem',
        borderRadius: '8px',
        border: '1px solid var(--border-glow)',
        background: 'rgba(15, 23, 42, 0.2)',
        marginBottom: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div>
          <h4 style={{ margin: '0 0 0.375rem 0', fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <Award size={14} /> Problem Solving &amp; Algorithmic Thinking
          </h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            {report.problemSolving}
          </p>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
          <h4 style={{ margin: '0 0 0.375rem 0', fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <Code size={14} /> Code Quality &amp; Architecture
          </h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            {report.codeQuality}
          </p>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
          <h4 style={{ margin: '0 0 0.375rem 0', fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <MessageSquare size={14} /> Communication &amp; Collaboration
          </h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            {report.communication}
          </p>
        </div>
      </div>

      {/* Grid: Topics & Next Steps */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {/* Recommended Topics */}
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-glow)', background: 'rgba(15, 23, 42, 0.2)' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <BookOpen size={14} className="text-primary" /> Recommended Study Topics
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {report.recommendedTopics.map((topic, idx) => (
              <span key={idx} style={{
                fontSize: '0.75rem',
                padding: '0.25rem 0.625rem',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-secondary)'
              }}>
                {topic}
              </span>
            ))}
          </div>
        </div>

        {/* Next Steps */}
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-glow)', background: 'rgba(15, 23, 42, 0.2)' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <List size={14} className="text-primary" /> Next Steps
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {report.nextSteps.map((step, idx) => (
              <li key={idx} style={{ lineHeight: '1.4' }}>{step}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
