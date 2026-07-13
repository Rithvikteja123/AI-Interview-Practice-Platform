import React from 'react';
import { Terminal, Clock, Cpu, AlertCircle, CheckCircle2 } from 'lucide-react';

const VerdictBadge = ({ verdict }) => {
  if (!verdict) return null;
  
  let color = '#f59e0b';
  let Icon = AlertCircle;
  let label = verdict;

  const vLower = verdict.toLowerCase();
  
  if (vLower.includes('accepted')) {
    color = '#14b8a6';
    Icon = CheckCircle2;
  } else if (vLower.includes('wrong') || vLower.includes('error') || vLower.includes('exceeded')) {
    color = '#ef4444';
  }

  return (
    <div className="verdict-badge" style={{ color, borderColor: `${color}44`, background: `${color}11` }}>
      <Icon size={14} />
      {label}
    </div>
  );
};

export default function OutputPanel({ result, isRunning }) {
  if (isRunning) {
    return (
      <div className="output-panel output-panel--loading">
        <div className="spinner" style={{ width: 24, height: 24, borderWidth: 2 }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Executing code...</span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="output-panel output-panel--empty">
        <Terminal size={32} color="var(--text-muted)" style={{ opacity: 0.5 }} />
        <p>Run your code to see the output here.</p>
      </div>
    );
  }

  const { stdout, stderr, compileOutput, verdict, runtime, memory, user, isSubmit } = result;

  const hasOutput = stdout || stderr || compileOutput;

  return (
    <div className="output-panel">
      <div className="output-panel__header">
        <VerdictBadge verdict={verdict} />
        {user && (
          <div className="output-panel__runner">
            Run by <strong>{user.name}</strong> {isSubmit ? '(Submit)' : '(Run)'}
          </div>
        )}
        <div className="output-panel__stats">
          <span title="Execution Time"><Clock size={13} /> {runtime ? `${runtime}s` : 'N/A'}</span>
          <span title="Memory Used"><Cpu size={13} /> {memory ? `${memory} KB` : 'N/A'}</span>
        </div>
      </div>

      <div className="output-panel__body">
        {compileOutput && (
          <div className="output-section output-section--error">
            <div className="output-section__title">Compiler Output</div>
            <pre>{compileOutput}</pre>
          </div>
        )}

        {stderr && (
          <div className="output-section output-section--error">
            <div className="output-section__title">Standard Error</div>
            <pre>{stderr}</pre>
          </div>
        )}

        {stdout && (
          <div className="output-section">
            <div className="output-section__title">Standard Output</div>
            <pre>{stdout}</pre>
          </div>
        )}

        {!hasOutput && (
          <div className="output-section">
            <div className="output-section__title" style={{ color: 'var(--text-muted)' }}>No output produced</div>
          </div>
        )}
      </div>
    </div>
  );
}
