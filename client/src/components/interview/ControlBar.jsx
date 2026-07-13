import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff, LogOut, PhoneOff } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// ControlBar
// Mic toggle + Camera toggle + Leave button.
// In Step 4, toggling mic/cam will call MediaContext to
// enable/disable tracks on the live RTCPeerConnection.
// ─────────────────────────────────────────────────────────────

const ControlBar = ({
  onLeave,
  onToggleMic,
  onToggleCamera,
  isMuted     = false,
  isCameraOff = false,
  roomStatus,
}) => {
  // Local optimistic UI state (Step 4 will lift this to MediaContext)
  const [micMuted,   setMicMuted]   = useState(isMuted);
  const [camOff,     setCamOff]     = useState(isCameraOff);

  const handleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    onToggleMic?.(next);
  };

  const handleCam = () => {
    const next = !camOff;
    setCamOff(next);
    onToggleCamera?.(next);
  };

  return (
    <div className="control-bar" role="toolbar" aria-label="Meeting controls">
      {/* Mic Toggle */}
      <button
        id="ctrl-mic"
        onClick={handleMic}
        className={`control-btn ${micMuted ? 'control-btn--off' : 'control-btn--on'}`}
        title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
        aria-pressed={micMuted}
      >
        <div className="control-btn__icon">
          {micMuted ? <MicOff size={18} /> : <Mic size={18} />}
        </div>
        <span className="control-btn__label">{micMuted ? 'Unmute' : 'Mute'}</span>
      </button>

      {/* Camera Toggle */}
      <button
        id="ctrl-cam"
        onClick={handleCam}
        className={`control-btn ${camOff ? 'control-btn--off' : 'control-btn--on'}`}
        title={camOff ? 'Turn on camera' : 'Turn off camera'}
        aria-pressed={camOff}
      >
        <div className="control-btn__icon">
          {camOff ? <VideoOff size={18} /> : <Video size={18} />}
        </div>
        <span className="control-btn__label">{camOff ? 'Start Cam' : 'Stop Cam'}</span>
      </button>

      {/* Divider */}
      <div className="control-bar__divider" aria-hidden="true" />

      {/* Leave button */}
      <button
        id="ctrl-leave"
        onClick={onLeave}
        className="control-btn control-btn--leave"
        title="Leave interview"
      >
        <div className="control-btn__icon">
          <PhoneOff size={18} />
        </div>
        <span className="control-btn__label">Leave</span>
      </button>
    </div>
  );
};

export default ControlBar;
