import React from 'react';
import { Users, Shield, Mic, MicOff, Video, VideoOff } from 'lucide-react';
import Timer from './Timer';

// ─────────────────────────────────────────────────────────────
// ParticipantPanel  (moved to components/interview/)
// Upgraded with:
//  • Speaking glow ring on avatar (VAD / Discord style)
//  • Mic + Camera status icons per participant
//  • Typing indicator still present
// ─────────────────────────────────────────────────────────────

const ParticipantPanel = ({ participants, room, session, typingUsers, mediaState = {} }) => {
  const hostId = room?.host?._id || room?.host;

  return (
    <aside className="participant-panel">
      {/* Session Timer */}
      <div className="panel-section" style={{ borderBottom: '1px solid var(--border-glow)' }}>
        <div className="panel-section-title">Session Clock</div>
        <Timer
          startedAt={session?.startedAt}
          endedAt={session?.endedAt}
          status={room?.status}
        />
      </div>

      {/* Participant List */}
      <div className="panel-section" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="panel-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Users size={13} color="var(--text-muted)" />
          Participants ({participants.length})
        </div>

        <div className="participant-list" style={{ padding: 0, marginTop: '0.5rem' }}>
          {participants.map((p) => {
            const isHost    = hostId === p.userId;
            const isTyping  = !!typingUsers[p.name];
            const ms        = mediaState[p.userId] || {};
            const speaking  = ms.isSpeaking  || false;
            const muted     = ms.isMuted     || false;
            const camOff    = ms.isCameraOff || false;

            return (
              <div key={p.userId} className={`participant-item ${speaking ? 'participant-item--speaking' : ''}`}>
                {/* Avatar with speaking ring */}
                <div className={`participant-avatar ${speaking ? 'participant-avatar--speaking' : ''}`}>
                  {p.name.charAt(0).toUpperCase()}
                </div>

                {/* Meta */}
                <div className="participant-meta" style={{ flex: 1 }}>
                  <span className="participant-name">{p.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span
                      className="participant-role"
                      style={{ color: isHost ? 'var(--primary)' : 'var(--text-muted)' }}
                    >
                      {isHost ? (
                        <><Shield size={9} fill="var(--primary)" /> Host</>
                      ) : 'Guest'}
                    </span>
                    {isTyping && (
                      <div className="typing-indicator-chat" style={{ padding: 0, background: 'none' }}>
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Icons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  {muted
                    ? <MicOff size={12} color="var(--text-muted)" title="Muted" />
                    : <Mic   size={12} color="var(--accent)"      title="Mic on" />
                  }
                  {camOff
                    ? <VideoOff size={12} color="var(--text-muted)" title="Camera off" />
                    : <Video    size={12} color="var(--accent)"     title="Camera on"  />
                  }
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
