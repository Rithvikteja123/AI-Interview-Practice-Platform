import React from 'react';
import { Users, Shield, User } from 'lucide-react';
import Timer from './Timer';

const ParticipantPanel = ({ participants, room, session, typingUsers }) => {
  // Extract host ID from room detail object
  const hostId = room?.host?._id || room?.host;

  return (
    <aside className="participant-panel">
      {/* Session Timer Block */}
      <div className="panel-section" style={{ borderBottom: '1px solid var(--border-glow)' }}>
        <div className="panel-section-title">Session Clock</div>
        <div style={{ marginTop: '0.25rem' }}>
          <Timer
            startedAt={session?.startedAt}
            endedAt={session?.endedAt}
            status={room?.status}
          />
        </div>
      </div>

      {/* Participants Presence Block */}
      <div className="panel-section" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="panel-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Users size={14} color="#94a3b8" />
          Active Users ({participants.length})
        </div>

        <div className="participant-list" style={{ padding: 0, marginTop: '0.5rem' }}>
          {participants.map((p) => {
            const isUserHost = hostId === p.userId;
            const isTyping = !!typingUsers[p.name];

            return (
              <div key={p.userId} className="participant-item">
                <div className="participant-info">
                  <div className="participant-avatar">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="participant-meta">
                    <span className="participant-name">{p.name}</span>
                    <span className="participant-role" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: isUserHost ? 'var(--primary)' : 'var(--text-muted)' }}>
                      {isUserHost ? (
                        <>
                          <Shield size={10} fill="var(--primary)" />
                          Host
                        </>
                      ) : (
                        'Guest'
                      )}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {isTyping && (
                    <div className="typing-indicator-chat" style={{ padding: 0, background: 'transparent' }}>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  )}
                  <span className="online-indicator" title="Connected" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default ParticipantPanel;
