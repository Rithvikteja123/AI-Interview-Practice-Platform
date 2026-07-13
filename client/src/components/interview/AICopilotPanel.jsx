import React, { useState } from 'react';
import { Sparkles, RefreshCw, Eye, MessageSquare, HelpCircle, ArrowRight, Loader2 } from 'lucide-react';
import { aiAPI } from '../../services/api';

export default function AICopilotPanel({ roomCode, getLatestCode }) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState('');

  const fetchSuggestion = async () => {
    setLoading(true);
    setError('');
    try {
      const code = getLatestCode ? getLatestCode() : '';
      const data = await aiAPI.getSuggestion(roomCode, code);
      if (data.success) {
        setSuggestion(data.suggestion);
      } else {
        setError(data.message || 'Failed to generate suggestions');
      }
    } catch (err) {
      setError(err.message || 'Error communicating with AI Copilot');
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case 'probe': return { bg: 'rgba(59, 130, 246, 0.1)', text: '#3b82f6' };
      case 'hint': return { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b' };
      case 'optimization': return { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981' };
      case 'edge-case': return { bg: 'rgba(239, 68, 68, 0.1)', text: '#ef4444' };
      case 'follow-up': return { bg: 'rgba(139, 92, 246, 0.1)', text: '#8b5cf6' };
      default: return { bg: 'rgba(255,255,255,0.05)', text: 'var(--text-muted)' };
    }
  };

  const badge = suggestion ? getBadgeColor(suggestion.type) : null;

  return (
    <div className="copilot-panel glass" style={{
      padding: '1rem',
      borderRadius: '8px',
      border: '1px solid var(--border-glow)',
      background: 'rgba(15, 23, 42, 0.3)',
      marginBottom: '1rem'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} className="text-primary animate-pulse" />
          <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>AI Interview Copilot</h4>
        </div>
        <button
          onClick={fetchSuggestion}
          disabled={loading}
          className="secondary-btn"
          style={{
            padding: '4px 8px',
            fontSize: '0.75rem',
            height: '26px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          {loading ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <RefreshCw size={12} />
          )}
          {suggestion ? 'Refresh' : 'Analyze Code'}
        </button>
      </div>

      {error && (
        <div style={{
          color: '#ef4444',
          fontSize: '0.75rem',
          background: 'rgba(239,68,68,0.1)',
          padding: '0.5rem',
          borderRadius: '4px',
          border: '1px solid rgba(239,68,68,0.2)',
          marginBottom: '0.5rem'
        }}>
          {error}
        </div>
      )}

      {!suggestion && !loading && (
        <div style={{
          textAlign: 'center',
          padding: '1.25rem 0',
          color: 'var(--text-muted)',
          fontSize: '0.8rem'
        }}>
          Click "Analyze Code" to scan candidate's progress and receive real-time probing suggestions.
        </div>
      )}

      {loading && !suggestion && (
        <div style={{
          textAlign: 'center',
          padding: '1.25rem 0',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Loader2 size={14} className="animate-spin text-primary" />
          AI is reviewing current code and test status...
        </div>
      )}

      {suggestion && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          fontSize: '0.8rem',
          marginTop: '0.5rem',
          position: 'relative'
        }}>
          {loading && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              zIndex: 10
            }}>
              <Loader2 size={20} className="animate-spin text-primary" />
            </div>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Eye size={12} /> Observation
              </span>
              <span style={{
                fontSize: '0.65rem',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: '4px',
                backgroundColor: badge.bg,
                color: badge.text,
                textTransform: 'uppercase',
                border: `1px solid ${badge.text}22`
              }}>
                {suggestion.type}
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--text)', lineHeight: '1.4' }}>
              {suggestion.observation}
            </p>
          </div>

          <div>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
              <MessageSquare size={12} /> Suggested Probing Question
            </span>
            <div style={{
              padding: '0.625rem',
              borderRadius: '6px',
              background: 'rgba(0,0,0,0.15)',
              borderLeft: '3px solid var(--primary)',
              color: 'var(--text)',
              fontWeight: 500,
              lineHeight: '1.4'
            }}>
              "{suggestion.suggestedQuestion}"
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.125rem' }}>
              <HelpCircle size={12} /> Strategic Reason
            </span>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.75rem', lineHeight: '1.3' }}>
              {suggestion.reason}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
