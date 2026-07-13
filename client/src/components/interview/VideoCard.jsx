import React from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// VideoCard
// Single participant tile in the video grid.
// isSpeaking  → Discord-style pulsing border glow
// isCameraOff → darkened overlay with avatar initials
// isMuted     → muted icon badge
// stream prop will carry the MediaStream in Step 4.
// ─────────────────────────────────────────────────────────────

const VideoCard = ({
  name        = 'Unknown',
  role        = 'candidate',
  isSpeaking  = false,
  isCameraOff = true,
  isMuted     = false,
  stream      = null,   // MediaStream — wired in Step 4
  isLocal     = false,
  videoRef    = null,
}) => {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleColor = role === 'interviewer' ? '#6366f1' : '#14b8a6';

  return (
    <div
      className={`video-card ${isSpeaking ? 'video-card--speaking' : ''} ${isCameraOff ? 'video-card--cam-off' : ''}`}
      aria-label={`${name} video`}
    >
      {/* Live video element — hidden until stream attached in Step 4 */}
      {stream && !isCameraOff && (
        <video
          className="video-card__stream"
          autoPlay
          playsInline
          muted={isLocal}
          ref={(el) => {
            if (el && stream) el.srcObject = stream;
            if (videoRef) videoRef.current = el;
          }}
        />
      )}

      {/* Camera-off / placeholder state */}
      {(isCameraOff || !stream) && (
        <div className="video-card__avatar-wrap">
          <div
            className="video-card__avatar"
            style={{ background: `linear-gradient(135deg, ${roleColor} 0%, ${roleColor}99 100%)` }}
          >
            {initials}
          </div>
        </div>
      )}

      {/* Name + role pill */}
      <div className="video-card__label">
        <span className="video-card__name">{name}{isLocal ? ' (You)' : ''}</span>
        <span className="video-card__role" style={{ color: roleColor }}>{role}</span>
      </div>

      {/* Status icons */}
      <div className="video-card__status-icons">
        {isMuted
          ? <div className="video-card__icon video-card__icon--muted" title="Mic muted"><MicOff size={12} /></div>
          : null
        }
        {isCameraOff
          ? <div className="video-card__icon video-card__icon--cam-off" title="Camera off"><VideoOff size={12} /></div>
          : null
        }
      </div>

      {/* Speaking glow ring overlay */}
      {isSpeaking && <div className="video-card__speaking-ring" />}
    </div>
  );
};

export default VideoCard;
