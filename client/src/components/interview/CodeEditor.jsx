import React, { useState, useCallback, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useSocket } from '../../context/SocketContext';
import { Code2, History, X, TerminalSquare, FileCode2 } from 'lucide-react';
import { judgeAPI } from '../../services/judgeApi';

import LanguageSelector from '../CodeRunner/LanguageSelector';
import TestcasePanel    from '../CodeRunner/TestcasePanel';
import OutputPanel      from '../CodeRunner/OutputPanel';
import RunButton        from '../CodeRunner/RunButton';
import SubmitButton     from '../CodeRunner/SubmitButton';

const CodeEditor = ({
  roomCode,
  roomStatus,
  timeline,
  onSelectTimelineSnapshot,
  recordActivity,
  session,
  activeProblemId,
  isHost = false,
  userRole = '',
}) => {
  const { code, sendCodeChange, broadcastRunResult, runResult, setRunResult } = useSocket();
  const [language,          setLanguage]          = useState('javascript');
  const [showTimelinePanel, setShowTimelinePanel] = useState(false);
  const [cursorInfo,        setCursorInfo]        = useState({ line: 1, col: 1 });
  const [lineCount,         setLineCount]         = useState(1);
  
  // Runner state
  const [stdin, setStdin] = useState('');
  const [activeTab, setActiveTab] = useState('testcases'); // testcases | output
  const [isExecuting, setIsExecuting] = useState(false);
  const [localResult, setLocalResult] = useState(null);

  const storedRole = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').role; } catch { return ''; } })();
  const isInterviewer = isHost || userRole === 'interviewer' || storedRole === 'interviewer';
  const isReadOnly = isInterviewer || roomStatus === 'ended';

  // Listen to broadcasted run results
  useEffect(() => {
    if (runResult) {
      setLocalResult(runResult.result);
      setActiveTab('output');
    }
  }, [runResult]);

  const handleEditorChange = useCallback((value) => {
    if (isReadOnly) return;
    sendCodeChange(roomCode, value || '');
    recordActivity?.();
    setLineCount((value || '').split('\n').length);
  }, [roomCode, isReadOnly, sendCodeChange, recordActivity]);

  const handleEditorMount = (editor) => {
    editor.onDidChangeCursorPosition((e) => {
      setCursorInfo({ line: e.position.lineNumber, col: e.position.column });
    });
    setLineCount((editor.getValue() || '').split('\n').length);
  };

  const handleRun = async () => {
    setIsExecuting(true);
    setActiveTab('output');
    setLocalResult(null);
    setRunResult(null); // Clear context result
    try {
      const result = await judgeAPI.runCode(language, code, stdin);
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      setLocalResult(result);
      // Broadcast this run result to everyone in the room
      broadcastRunResult(roomCode, result, user, false);
    } catch (err) {
      setLocalResult({ compileOutput: err.message, verdict: 'Error' });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmit = async () => {
    setIsExecuting(true);
    setActiveTab('output');
    setLocalResult(null);
    setRunResult(null);
    try {
      const sessionId = session?._id;
      const data = await judgeAPI.submitCode(roomCode, sessionId, language, code, stdin, activeProblemId);
      const result = data.submission;
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      setLocalResult(result);
      broadcastRunResult(roomCode, result, user, true);
    } catch (err) {
      setLocalResult({ compileOutput: err.message, verdict: 'Error' });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="editor-container">
      {/* ── Header ── */}
      <div className="editor-header">
        <div className="editor-title">
          <Code2 size={15} color="var(--primary)" />
          <span>Workspace</span>
          {isInterviewer && (
            <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '4px', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', fontWeight: 600, marginLeft: '0.5rem' }}>
              🔒 Candidate Workspace (Observation Only)
            </span>
          )}
        </div>

        <div className="editor-controls">
          {timeline && timeline.length > 0 && (
            <button
              onClick={() => setShowTimelinePanel(v => !v)}
              className="timeline-btn"
              title="View edit history replay"
            >
              <History size={13} />
              Replay ({timeline.length})
            </button>
          )}

          <LanguageSelector 
            language={language} 
            setLanguage={setLanguage} 
            disabled={isReadOnly} 
          />
          <RunButton onClick={handleRun} disabled={isReadOnly} loading={isExecuting && !localResult} />
          <SubmitButton onClick={handleSubmit} disabled={isReadOnly} loading={isExecuting && !localResult} />
        </div>
      </div>

      {/* ── Monaco Editor ── */}
      <div className="editor-workspace" style={{ flex: '1 1 50%' }}>
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            fontSize:             14,
            minimap:              { enabled: false },
            lineNumbers:          'on',
            roundedSelection:     true,
            scrollBeyondLastLine: false,
            readOnly:             isReadOnly,
            cursorBlinking:       'smooth',
            cursorSmoothCaretAnimation: 'on',
            formatOnType:         true,
            tabSize:              2,
            fontFamily:           'JetBrains Mono, monospace',
            fontLigatures:        true,
            renderLineHighlight:  'all',
            bracketPairColorization: { enabled: true },
            padding:              { top: 16 },
          }}
        />

        {/* ── Timeline Slide-out Panel ── */}
        {showTimelinePanel && timeline && (
          <div className="timeline-side-panel glass">
            <div className="timeline-panel-header">
              <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>Code Timeline</span>
              <button onClick={() => setShowTimelinePanel(false)} className="icon-btn">
                <X size={15} />
              </button>
            </div>
            <div className="timeline-list">
              {timeline.map((item, idx) => (
                <div key={idx} onClick={() => { onSelectTimelineSnapshot(item.code); setShowTimelinePanel(false); }} className="timeline-item">
                  <div className="timeline-item-meta">
                    <span style={{ fontWeight: 600, color: 'var(--primary)' }}>Snap #{idx + 1}</span>
                    <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="timeline-item-snippet">{item.code.trim().substring(0, 50) || '// Empty'}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Console / Bottom Pane ── */}
      <div className="editor-console-pane">
        <div className="console-tabs">
          <button 
            className={`console-tab ${activeTab === 'testcases' ? 'console-tab--active' : ''}`}
            onClick={() => setActiveTab('testcases')}
          >
            <FileCode2 size={14} /> Testcases
          </button>
          <button 
            className={`console-tab ${activeTab === 'output' ? 'console-tab--active' : ''}`}
            onClick={() => setActiveTab('output')}
          >
            <TerminalSquare size={14} /> Console Output
          </button>
        </div>
        
        <div className="console-content">
          {activeTab === 'testcases' ? (
            <TestcasePanel stdin={stdin} setStdin={setStdin} readOnly={isReadOnly} />
          ) : (
            <OutputPanel result={localResult || (runResult ? runResult.result : null)} isRunning={isExecuting} />
          )}
        </div>
      </div>

      {/* ── Status Bar ── */}
      <div className="editor-status-bar">
        <span>Lines: {lineCount}</span>
        <span className="editor-status-bar__sep" />
        <span>Ln {cursorInfo.line}, Col {cursorInfo.col}</span>
        {isReadOnly && (
          <>
            <span className="editor-status-bar__sep" />
            <span style={{ color: 'var(--text-muted)' }}>Read Only</span>
          </>
        )}
      </div>
    </div>
  );
};

export default CodeEditor;
