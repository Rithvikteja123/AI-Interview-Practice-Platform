import React from 'react';

export default function TestcasePanel({ stdin, setStdin, readOnly = false }) {
  return (
    <div className="testcase-panel">
      <div className="panel-header-small">Custom Input</div>
      <textarea
        className="input-field testcase-textarea"
        value={stdin}
        onChange={(e) => setStdin(e.target.value)}
        placeholder="Enter custom input here..."
        disabled={readOnly}
        spellCheck="false"
      />
    </div>
  );
}
