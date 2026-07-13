import React from 'react';
import VideoCard from './VideoCard';
import { Video } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// VideoGrid
// Renders 2 video cards: interviewer (top) + candidate (bottom).
// Streams and speaking/muted state will be injected by
// MediaContext in Step 4.  For now shows placeholder state.
// ─────────────────────────────────────────────────────────────

const VideoGrid = ({ participants = [], mediaState = {}, localUserId = '', localVideoRef = null }) => {
  // Separate participants by role
  const interviewer = participants.find(p => p.role === 'interviewer');
  const candidate   = participants.find(p => p.role === 'candidate');

  // Fallback cards when participants haven't loaded yet
  const renderCard = (participant, fallbackRole) => {
    if (!participant) {
      return (
        <VideoCard
          key={fallbackRole}
          name={fallbackRole === 'interviewer' ? 'Interviewer' : 'Candidate'}
          role={fallbackRole}
          isCameraOff={true}
          isMuted={true}
          isSpeaking={false}
        />
      );
    }
    const ms = mediaState[participant.userId] || {};
    const isLocal = participant.userId === localUserId;
    return (
      <VideoCard
        key={participant.userId}
        name={participant.name}
        role={participant.role || fallbackRole}
        isSpeaking={ms.isSpeaking  || false}
        isCameraOff={ms.isCameraOff !== undefined ? ms.isCameraOff : true}
        isMuted={ms.isMuted         !== undefined ? ms.isMuted     : false}
        stream={ms.stream           || null}
        isLocal={isLocal}
        videoRef={isLocal ? localVideoRef : null}
      />
    );
  };

  return (
    <aside className="video-grid" aria-label="Video area">
      <div className="video-grid__header">
        <Video size={14} color="var(--primary)" />
        <span>Video</span>
      </div>
      <div className="video-grid__cards">
        {renderCard(interviewer, 'interviewer')}
        {renderCard(candidate,   'candidate')}
      </div>
    </aside>
  );
};

export default VideoGrid;
