import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useSocket } from '../context/SocketContext';
import { Code2, History, X } from 'lucide-react';

const CodeEditor = ({ roomCode, roomStatus, timeline, onSelectTimelineSnapshot }) => {
  const { code, sendCodeChange } = useSocket();
  const [language, setLanguage] = useState('javascript');
  const [showTimelinePanel, setShowTimelinePanel] = useState(false);

  const handleEditorChange = (value) => {
    // Only send changes if room is active (or waiting, but not ended)
    if (roomStatus === 'ended') return;
    sendCodeChange(roomCode, value || '');
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <div className="editor-title">
          <Code2 size={16} color="var(--primary)" />
          Collaborative Workspace
        </div>

        <div className="editor-controls">
          {timeline && timeline.length > 0 && (
            <button
              onClick={() => setShowTimelinePanel(!showTimelinePanel)}
              className="timeline-btn"
              title="View edit history replay"
            >
              <History size={14} />
              Replay Timeline ({timeline.length})
            </button>
          )}

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="language-selector"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </div>
      </div>

      <div className="editor-workspace">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            lineNumbers: 'on',
            roundedSelection: true,
            scrollBeyondLastLine: false,
            readOnly: roomStatus === 'ended',
            cursorBlinking: 'smooth',
            formatOnType: true,
            tabSize: 2,
            fontFamily: 'var(--font-mono)'
          }}
        />

        {/* Timeline Playback slide-out */}
        {showTimelinePanel && timeline && (
          <div className="timeline-side-panel glass">
            <div className="timeline-panel-header">
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                Code Timeline Playback
              </span>
              <button
                onClick={() => setShowTimelinePanel(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="timeline-list">
              {timeline.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    onSelectTimelineSnapshot(item.code);
                    setShowTimelinePanel(false);
                  }}
                  className="timeline-item"
                >
                  <div className="timeline-item-meta">
                    <span style={{ fontWeight: 600, color: 'var(--primary)' }}>Snap #{idx + 1}</span>
                    <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="timeline-item-snippet">
                    {item.code.trim().substring(0, 45) || '// Empty code'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeEditor;
