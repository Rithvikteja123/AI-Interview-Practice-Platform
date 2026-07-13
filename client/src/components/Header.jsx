import React, { useState } from 'react';
import { Copy, Check, LogOut, Play, Square, Code } from 'lucide-react';

const Header = ({ room, user, onLeave, onStart, onEnd, loading }) => {
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const roomCode = room.roomCode;
  // Determine if current user is the host
  const hostId = room.host?._id || room.host;
  const currentUserId = user?._id || user?.id;
  const isHost = hostId === currentUserId;

  const handleCopy = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="workspace-header">
      <div className="header-left">
        <div className="logo-container">
          <Code size={24} color="#6366f1" />
          <span className="gradient-title" style={{ fontWeight: 800 }}>AceMock</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="room-badge">
            <span>Room: {roomCode}</span>
            <button onClick={handleCopy} title="Copy Code">
              {copied ? <Check size={14} color="#14b8a6" /> : <Copy size={14} />}
            </button>
          </div>

          <span className={`status-badge ${room.status}`}>
            {room.status}
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Host Control Actions */}
        {isHost && (
          <>
            {room.status === 'waiting' && (
              <button
                disabled={loading}
                onClick={onStart}
                className="gradient-btn"
                style={{
                  background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
                  boxShadow: '0 4px 15px rgba(20, 184, 166, 0.25)',
                  padding: '0.5rem 1rem',
                  fontSize: '0.85rem'
                }}
              >
                <Play size={15} fill="currentColor" />
                Start Session
              </button>
            )}

            {room.status === 'active' && (
              <button
                disabled={loading}
                onClick={onEnd}
                className="gradient-btn"
                style={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.25)',
                  padding: '0.5rem 1rem',
                  fontSize: '0.85rem'
                }}
              >
                <Square size={14} fill="currentColor" />
                End Session
              </button>
            )}
          </>
        )}

        <button
          onClick={onLeave}
          className="secondary-btn"
          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.375rem' }}
        >
          <LogOut size={14} />
          Leave Space
        </button>
      </div>
    </header>
  );
};

export default Header;
