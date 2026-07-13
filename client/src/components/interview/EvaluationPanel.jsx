import React, { useState } from 'react';
import { roomsAPI } from '../../services/api';
import { ClipboardCheck, Loader2 } from 'lucide-react';

export default function EvaluationPanel({ roomCode, session, onClose }) {
  const [score, setScore] = useState(session?.evaluation?.score || '');
  const [feedback, setFeedback] = useState(session?.evaluation?.feedback || '');
  const [strongAreas, setStrongAreas] = useState((session?.evaluation?.strongAreas || []).join(', '));
  const [weakAreas, setWeakAreas] = useState((session?.evaluation?.weakAreas || []).join(', '));
  const [hireRecommendation, setHireRecommendation] = useState(session?.evaluation?.hireRecommendation || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await roomsAPI.evaluate({
        roomCode,
        score: score ? Number(score) : undefined,
        feedback,
        strongAreas: strongAreas.split(',').map(s => s.trim()).filter(Boolean),
        weakAreas: weakAreas.split(',').map(s => s.trim()).filter(Boolean),
        hireRecommendation
      });
      setSuccess(true);
      setTimeout(() => {
        if (onClose) onClose();
      }, 2000);
    } catch (err) {
      alert(err.message || 'Failed to submit evaluation');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="evaluation-panel glass" style={{ padding: '1.5rem', borderRadius: '8px', maxWidth: '500px', width: '100%', margin: '0 auto', color: 'var(--text)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glow)', paddingBottom: '0.75rem' }}>
        <ClipboardCheck size={20} color="var(--primary)" />
        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Interviewer Evaluation</h3>
      </div>

      {success ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#10b981' }}>
          <ClipboardCheck size={48} style={{ margin: '0 auto 1rem' }} />
          <h4>Evaluation Submitted Successfully</h4>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Score (0-10)</label>
            <input 
              type="number" 
              min="0" max="10" 
              value={score} 
              onChange={e => setScore(e.target.value)}
              className="auth-input"
              style={{ width: '100%' }}
              placeholder="e.g. 8"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Hire Recommendation</label>
            <select 
              value={hireRecommendation} 
              onChange={e => setHireRecommendation(e.target.value)}
              className="auth-input"
              style={{ width: '100%', appearance: 'none', backgroundColor: 'var(--bg-tertiary)' }}
            >
              <option value="">Select Recommendation...</option>
              <option value="Strong Hire">Strong Hire</option>
              <option value="Hire">Hire</option>
              <option value="Leaning Hire">Leaning Hire</option>
              <option value="Leaning No Hire">Leaning No Hire</option>
              <option value="No Hire">No Hire</option>
              <option value="Strong No Hire">Strong No Hire</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Strong Areas (comma separated)</label>
            <input 
              type="text" 
              value={strongAreas} 
              onChange={e => setStrongAreas(e.target.value)}
              className="auth-input"
              style={{ width: '100%' }}
              placeholder="e.g. Data Structures, Communication"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Weak Areas (comma separated)</label>
            <input 
              type="text" 
              value={weakAreas} 
              onChange={e => setWeakAreas(e.target.value)}
              className="auth-input"
              style={{ width: '100%' }}
              placeholder="e.g. System Design, Edge Cases"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Overall Feedback</label>
            <textarea 
              value={feedback} 
              onChange={e => setFeedback(e.target.value)}
              className="auth-input"
              style={{ width: '100%', minHeight: '100px', resize: 'vertical' }}
              placeholder="Detailed interview notes..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            {onClose && (
              <button type="button" onClick={onClose} className="secondary-btn" style={{ padding: '0.5rem 1rem' }}>
                Cancel
              </button>
            )}
            <button type="submit" className="primary-btn" disabled={isSubmitting} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              Submit Evaluation
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
