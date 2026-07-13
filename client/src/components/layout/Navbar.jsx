import React, { useState } from 'react';
import { Copy, Check, LogOut, Play, Square } from 'lucide-react';
import TrustScoreWidget from '../analytics/TrustScoreWidget';

// ─────────────────────────────────────────────────────────────
// Navbar  (replaces Header, moved to components/layout/)
// Upgraded with:
//  • AceMock circular logo image
//  • Apple-style clean wordmark
//  • TrustScoreWidget (interviewer-only)
//  • Connection quality indicator
// ─────────────────────────────────────────────────────────────

const Navbar = ({
  room,
  user,
  onLeave,
  onStart,
  onEnd,
  loading,
  trustScore,
  isConnected,
}) => {
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const roomCode      = room.roomCode;
  const hostId        = room.host?._id || room.host;
  const currentUserId = user?._id || user?.id;
  const isHost        = hostId === currentUserId;

  const handleCopy = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="workspace-header" role="banner">
      {/* ── Left: Logo + Room ── */}
      <div className="header-left">
        <div className="logo-container">
          <img
            src="/acemock-logo.png"
            alt="AceMock Logo"
            className="navbar-logo-img"
          />
          <span className="navbar-wordmark">AceMock</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div className="room-badge" id="room-badge">
            <span>Room: {roomCode}</span>
            <button onClick={handleCopy} title="Copy room code" id="btn-copy-room">
              {copied
                ? <Check size={13} color="#14b8a6" />
                : <Copy  size={13} />
              }
            </button>
          </div>

          <span className={`status-badge ${room.status}`}>
            {room.status === 'waiting' ? '● Waiting' : room.status === 'active' ? '● Live' : '● Ended'}
          </span>
        </div>
      </div>

      {/* ── Center: Trust Score (interviewer only) ── */}
      {isHost && trustScore && room.status === 'active' && (
        <div className="header-mid">
          <TrustScoreWidget
            score={trustScore.score}
            scoreColor={trustScore.scoreColor}
            scoreLabel={trustScore.scoreLabel}
            penalties={trustScore.penalties}
          />
        </div>
      )}

      {/* ── Right: Connection + Controls ── */}
      <div className="header-right">
        {/* Connection indicator */}
        <div
          className="connection-dot"
          style={{ background: isConnected ? '#14b8a6' : '#ef4444' }}
          title={isConnected ? 'Connected' : 'Disconnected'}
        />

        {/* Host controls */}
        {isHost && (
          <>
            {room.status === 'waiting' && (
              <button
                id="btn-start-interview"
                disabled={loading}
                onClick={onStart}
                className="gradient-btn"
                style={{
                  background:  'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
                  boxShadow:   '0 4px 15px rgba(20,184,166,0.25)',
                  padding:     '0.45rem 1rem',
                  fontSize:    '0.83rem',
                }}
              >
                <Play size={14} fill="currentColor" />
                {loading ? 'Starting…' : 'Start Session'}
              </button>
            )}

            {room.status === 'active' && (
              <button
                id="btn-end-interview"
                disabled={loading}
                onClick={onEnd}
                className="gradient-btn"
                style={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  boxShadow:  '0 4px 15px rgba(239,68,68,0.25)',
                  padding:    '0.45rem 1rem',
                  fontSize:   '0.83rem',
                }}
              >
                <Square size={13} fill="currentColor" />
                {loading ? 'Ending…' : 'End Session'}
              </button>
            )}
          </>
        )}

        <button
          id="btn-leave-room"
          onClick={onLeave}
          className="secondary-btn"
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.83rem', gap: '0.375rem' }}
        >
          <LogOut size={13} />
          Leave
        </button>
      </div>
    </header>
  );
};

export default Navbar;
