import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

export default function ProblemPanel({
  problems = [],
  currentProblemIndex = 0,
  isHost = false,
  onChangeProblem,
}) {
  if (!problems || problems.length === 0) {
    return (
      <div className="problem-panel glass" style={{ padding: '1.5rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
        <BookOpen size={36} style={{ marginBottom: '0.75rem', opacity: 0.5 }} />
        <p style={{ fontSize: '0.9rem' }}>No problems assigned to this interview room.</p>
      </div>
    );
  }

  const problem = problems[currentProblemIndex];

  if (!problem) {
    return (
      <div className="problem-panel glass" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>Problem details unavailable.</p>
      </div>
    );
  }

  const hasPrevious = currentProblemIndex > 0;
  const hasNext = currentProblemIndex < problems.length - 1;

  const handlePrev = () => {
    if (isHost && hasPrevious) {
      onChangeProblem(currentProblemIndex - 1);
    }
  };

  const handleNext = () => {
    if (isHost && hasNext) {
      onChangeProblem(currentProblemIndex + 1);
    }
  };

  return (
    <div
      className="problem-panel glass"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '1.25rem',
        borderRadius: '8px',
        border: '1px solid var(--border-glow)',
        overflowY: 'auto',
        color: 'var(--text)',
      }}
    >
      {/* Header / Info */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          borderBottom: '1px solid var(--border-glow)',
          paddingBottom: '0.75rem'
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', tracking: '0.05em' }}>
            Problem {currentProblemIndex + 1} of {problems.length}
          </span>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.25rem 0 0 0' }}>{problem.title}</h2>
        </div>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            padding: '0.25rem 0.625rem',
            borderRadius: '4px',
            background: problem.difficulty === 'easy' ? 'rgba(20, 184, 166, 0.1)' : problem.difficulty === 'medium' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: problem.difficulty === 'easy' ? '#14b8a6' : problem.difficulty === 'medium' ? '#f59e0b' : '#ef4444',
            textTransform: 'capitalize'
          }}
        >
          {problem.difficulty}
        </span>
      </div>

      {/* Description */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem', lineHeight: '1.6' }}>
        <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
          {problem.description}
        </div>

        {/* Examples */}
        {problem.examples && problem.examples.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginTop: '0.5rem' }}>
            {problem.examples.map((ex, idx) => (
              <div key={idx} className="example-block" style={{ padding: '0.75rem', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.3)', border: '1px solid var(--border-glow)' }}>
                <strong style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.375rem' }}>
                  Example {idx + 1}
                </strong>
                <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div><span style={{ color: 'var(--text-muted)' }}>Input:</span> {ex.input}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Output:</span> {ex.output}</div>
                  {ex.explanation && (
                    <div style={{ marginTop: '0.25rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                      <span style={{ color: 'var(--text-muted)', fontStyle: 'normal' }}>Explanation:</span> {ex.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Constraints */}
        {problem.constraints && problem.constraints.length > 0 && (
          <div style={{ marginTop: '0.5rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>Constraints:</h4>
            <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.825rem' }}>
              {problem.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      {isHost && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.5rem',
            borderTop: '1px solid var(--border-glow)',
            paddingTop: '0.875rem'
          }}
        >
          <button
            onClick={handlePrev}
            disabled={!hasPrevious}
            className="secondary-btn"
            style={{
              padding: '0.5rem 0.875rem',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              opacity: hasPrevious ? 1 : 0.4,
              cursor: hasPrevious ? 'pointer' : 'not-allowed'
            }}
          >
            <ArrowLeft size={14} />
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={!hasNext}
            className="secondary-btn"
            style={{
              padding: '0.5rem 0.875rem',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              opacity: hasNext ? 1 : 0.4,
              cursor: hasNext ? 'pointer' : 'not-allowed'
            }}
          >
            Next
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
