import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Copy, Check, Share2, ArrowRight, Search, Trash2 } from 'lucide-react';
import AppLayout    from '../components/layout/AppLayout';
import { roomsAPI, problemsAPI } from '../services/api';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python',     label: 'Python'     },
  { value: 'java',       label: 'Java'        },
  { value: 'cpp',        label: 'C++'         },
  { value: 'go',         label: 'Go'          },
  { value: 'typescript', label: 'TypeScript'  },
];

const DIFFICULTIES = [
  { value: 'easy',   label: 'Easy',   color: '#14b8a6' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'hard',   label: 'Hard',   color: '#ef4444' },
];

const DURATIONS = [
  { value: 30,  label: '30 min' },
  { value: 45,  label: '45 min' },
  { value: 60,  label: '1 hour' },
  { value: 90,  label: '90 min' },
];

export default function CreateMeeting() {
  const navigate = useNavigate();

  const [title,      setTitle]      = useState('');
  const [language,   setLanguage]   = useState('javascript');
  const [difficulty, setDifficulty] = useState('medium');
  const [duration,   setDuration]   = useState(45);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [createdRoom, setCreatedRoom] = useState(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Problem selector states
  const [allProblems, setAllProblems] = useState([]);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [problemSearch, setProblemSearch] = useState('');
  const [problemDifficulty, setProblemDifficulty] = useState('');

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const data = await problemsAPI.list();
        setAllProblems(data.problems || []);
      } catch (err) {
        console.error('Failed to load problems:', err);
      }
    };
    fetchProblems();
  }, []);

  const filteredProblems = allProblems.filter(prob => {
    const matchesSearch = prob.title.toLowerCase().includes(problemSearch.toLowerCase());
    const matchesDiff = problemDifficulty ? prob.difficulty === problemDifficulty : true;
    return matchesSearch && matchesDiff;
  });

  const handleSelectProblem = (prob) => {
    if (selectedProblems.length >= 5) {
      setError('You can select a maximum of 5 problems');
      return;
    }
    if (selectedProblems.some(p => p._id === prob._id)) return;
    setSelectedProblems(prev => [...prev, prob]);
    setError('');
  };

  const handleRemoveProblem = (id) => {
    setSelectedProblems(prev => prev.filter(p => p._id !== id));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await roomsAPI.create({
        title,
        language,
        difficulty,
        scheduledDuration: duration,
        problemIds: selectedProblems.map(p => p._id),
      });
      setCreatedRoom(data.room);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(createdRoom.roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    const linkToCopy = createdRoom.inviteLink || `${window.location.origin}/join?code=${createdRoom.roomCode}`;
    navigator.clipboard.writeText(linkToCopy);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <AppLayout>
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Create Interview</h1>
            <p className="page-subtitle">Configure your room and share the code</p>
          </div>
        </div>

        <div className="create-meeting-grid">
          {/* ── Form ── */}
          <div className={`create-meeting-form glass ${createdRoom ? 'create-meeting-form--done' : ''}`}>
            {!createdRoom ? (
              <form onSubmit={handleCreate} noValidate>
                {error && (
                  <div className="auth-error" role="alert" style={{ marginBottom: '1rem' }}>
                    {error}
                  </div>
                )}

                {/* Room title */}
                <div className="create-field">
                  <label htmlFor="room-title">Room Name <span className="create-field__optional">(optional)</span></label>
                  <input
                    id="room-title"
                    type="text"
                    placeholder="e.g. Google SDE Round 2"
                    className="input-field"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    maxLength={60}
                  />
                </div>

                {/* Language */}
                <div className="create-field">
                  <label>Language</label>
                  <div className="create-chip-group">
                    {LANGUAGES.map(l => (
                      <button
                        key={l.value}
                        type="button"
                        className={`create-chip ${language === l.value ? 'create-chip--active' : ''}`}
                        onClick={() => setLanguage(l.value)}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div className="create-field">
                  <label>Difficulty</label>
                  <div className="create-chip-group">
                    {DIFFICULTIES.map(d => (
                      <button
                        key={d.value}
                        type="button"
                        className={`create-chip ${difficulty === d.value ? 'create-chip--active' : ''}`}
                        style={difficulty === d.value ? { borderColor: d.color, background: `${d.color}18`, color: d.color } : {}}
                        onClick={() => setDifficulty(d.value)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration */}
                <div className="create-field">
                  <label>Duration</label>
                  <div className="create-chip-group">
                    {DURATIONS.map(d => (
                      <button
                        key={d.value}
                        type="button"
                        className={`create-chip ${duration === d.value ? 'create-chip--active' : ''}`}
                        onClick={() => setDuration(d.value)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Problem Selection Section */}
                <div className="create-field">
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Select Coding Problems</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Selected: {selectedProblems.length} / 5
                    </span>
                  </label>

                  {/* Selected problem cards */}
                  {selectedProblems.length > 0 && (
                    <div className="selected-problems-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                      {selectedProblems.map((prob, idx) => (
                        <div
                          key={prob._id}
                          className="selected-problem-card glass"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.625rem 0.875rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-glow)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>#{idx + 1}</span>
                            <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{prob.title}</span>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                padding: '0.125rem 0.375rem',
                                borderRadius: '4px',
                                background: prob.difficulty === 'easy' ? 'rgba(20, 184, 166, 0.1)' : prob.difficulty === 'medium' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                color: prob.difficulty === 'easy' ? '#14b8a6' : prob.difficulty === 'medium' ? '#f59e0b' : '#ef4444',
                                textTransform: 'capitalize'
                              }}
                            >
                              {prob.difficulty}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProblem(prob._id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Problem search & list selector */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type="text"
                        placeholder="Search coding problems..."
                        className="input-field"
                        style={{ paddingLeft: '2.25rem', height: '38px' }}
                        value={problemSearch}
                        onChange={e => setProblemSearch(e.target.value)}
                      />
                    </div>
                    <select
                      className="input-field"
                      style={{ width: '120px', height: '38px', padding: '0 0.5rem' }}
                      value={problemDifficulty}
                      onChange={e => setProblemDifficulty(e.target.value)}
                    >
                      <option value="">All Diff</option>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  {/* Search results list dropdown/selector */}
                  <div
                    className="problem-search-results"
                    style={{
                      maxHeight: '180px',
                      overflowY: 'auto',
                      border: '1px solid var(--border-glow)',
                      borderRadius: '8px',
                      background: 'rgba(15, 23, 42, 0.4)',
                      padding: '0.375rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem'
                    }}
                  >
                    {filteredProblems.length === 0 ? (
                      <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>No problems found</div>
                    ) : (
                      filteredProblems.map(prob => {
                        const isSelected = selectedProblems.some(p => p._id === prob._id);
                        return (
                          <div
                            key={prob._id}
                            onClick={() => !isSelected && handleSelectProblem(prob)}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '6px',
                              cursor: isSelected ? 'default' : 'pointer',
                              background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                              opacity: isSelected ? 0.5 : 1,
                              transition: 'all 0.2s',
                              fontSize: '0.8rem',
                              border: isSelected ? '1px dashed rgba(99, 102, 241, 0.2)' : '1px solid transparent'
                            }}
                          >
                            <span style={{ fontWeight: 500 }}>{prob.title}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  color: prob.difficulty === 'easy' ? '#14b8a6' : prob.difficulty === 'medium' ? '#f59e0b' : '#ef4444',
                                  textTransform: 'capitalize'
                                }}
                              >
                                {prob.difficulty}
                              </span>
                              {!isSelected && (
                                <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.75rem' }}>
                                  + Add
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-create-interview"
                  disabled={loading}
                  className="gradient-btn"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '2rem' }}
                >
                  <Plus size={16} />
                  {loading ? 'Creating room…' : 'Create Interview'}
                </button>
              </form>
            ) : (
              /* ── Success state ── */
              <div className="share-card">
                <div className="share-card__icon">✅</div>
                <h2 className="share-card__title">Room Created!</h2>
                <p className="share-card__sub">Share this code with your candidate</p>

                <div className="share-card__code" id="room-code-display" style={{ marginBottom: '0.5rem' }}>
                  {createdRoom.roomCode}
                </div>
                
                {createdRoom.passcode && (
                  <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', marginBottom: '1.5rem', border: '1px dashed var(--border-glow)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Meeting Passcode (Save this, shown once)</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '2px' }}>
                      {createdRoom.passcode}
                    </div>
                  </div>
                )}

                <div className="share-card__actions">
                  <button
                    id="btn-copy-code"
                    onClick={copyCode}
                    className={`secondary-btn ${copiedCode ? 'secondary-btn--success' : ''}`}
                  >
                    {copiedCode ? <Check size={16} /> : <Copy size={16} />}
                    {copiedCode ? 'Copied!' : 'Copy Code'}
                  </button>
                  <button
                    id="btn-copy-link"
                    onClick={copyLink}
                    className={`secondary-btn ${copiedLink ? 'secondary-btn--success' : ''}`}
                  >
                    {copiedLink ? <Check size={16} /> : <Share2 size={16} />}
                    {copiedLink ? 'Copied Link!' : 'Copy Invite Link'}
                  </button>
                </div>

                <div className="share-card__details">
                  <span>🌐 {language}</span>
                  <span>⚡ {difficulty}</span>
                  <span>⏱ {duration} min</span>
                  {selectedProblems.length > 0 && (
                    <span>📚 {selectedProblems.length} Problem(s)</span>
                  )}
                </div>

                <button
                  id="btn-enter-room"
                  onClick={() => navigate(`/room/${createdRoom.roomCode}`)}
                  className="gradient-btn"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
                >
                  Enter Room <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => { setCreatedRoom(null); setSelectedProblems([]); }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', marginTop: '0.75rem' }}
                >
                  Create another room
                </button>
              </div>
            )}
          </div>

          {/* ── Info panel ── */}
          <div className="create-meeting-info">
            <div className="info-panel glass">
              <h3>How it works</h3>
              <ol className="info-panel__steps">
                <li><span>1</span> Configure the programming language and difficulty</li>
                <li><span>2</span> Select up to 5 coding problems for the candidate</li>
                <li><span>3</span> Share the 6-character room code with your candidate</li>
                <li><span>4</span> Start the interview and guide the candidate through the list</li>
              </ol>
            </div>
            <div className="info-panel glass" style={{ marginTop: '1rem' }}>
              <h3>Room features</h3>
              <ul className="info-panel__features">
                <li>✦ Real-time problem sync across interviewer and candidate</li>
                <li>✦ Collaborative Monaco editor per problem</li>
                <li>✦ Hidden server-side test case evaluation</li>
                <li>✦ WebRTC video &amp; audio</li>
                <li>✦ Interactivity evaluation metrics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
