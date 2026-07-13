import React from 'react';
import { Play } from 'lucide-react';

export default function RunButton({ onClick, disabled, loading }) {
  return (
    <button
      className="secondary-btn run-action-btn"
      onClick={onClick}
      disabled={disabled || loading}
      title="Run against custom input"
    >
      <Play size={14} fill="currentColor" />
      {loading ? 'Running...' : 'Run Code'}
    </button>
  );
}
