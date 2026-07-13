import React from 'react';
import { CloudUpload } from 'lucide-react';

export default function SubmitButton({ onClick, disabled, loading }) {
  return (
    <button
      className="gradient-btn submit-action-btn"
      onClick={onClick}
      disabled={disabled || loading}
      title="Submit code for evaluation"
    >
      <CloudUpload size={15} />
      {loading ? 'Submitting...' : 'Submit'}
    </button>
  );
}

