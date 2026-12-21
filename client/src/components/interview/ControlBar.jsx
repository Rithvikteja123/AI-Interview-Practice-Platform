import React from 'react';
import { Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, PhoneOff } from 'lucide-react';

const ControlBar = ({
  onLeave,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  isMuted          = false,
  isCameraOff      = false,
  isScreenSharing  = false,
}) => {
  return (
    <div className="control-bar" role="toolbar" aria-label="Meeting controls">
      {/* Mic Toggle */}
      <button
        id="ctrl-mic"
        onClick={onToggleMic}
        className={`control-btn ${isMuted ? 'control-btn--off' : 'control-btn--on'}`}
        title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        aria-pressed={isMuted}
      >
        <div className="control-btn__icon">
          {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
        </div>
        <span className="control-btn__label">{isMuted ? 'Unmute' : 'Mute'}</span>
      </button>

      {/* Camera Toggle */}
      <button
        id="ctrl-cam"
        onClick={onToggleCamera}
        className={`control-btn ${isCameraOff ? 'control-btn--off' : 'control-btn--on'}`}
        title={isCameraOff ? 'Turn on camera' : 'Turn off camera'}
        aria-pressed={isCameraOff}
      >
        <div className="control-btn__icon">
          {isCameraOff ? <VideoOff size={18} /> : <Video size={18} />}
        </div>
        <span className="control-btn__label">{isCameraOff ? 'Start Cam' : 'Stop Cam'}</span>
      </button>

      {/* Screen Share Toggle */}
      <button
        id="ctrl-screen"
        onClick={onToggleScreenShare}
        className={`control-btn ${isScreenSharing ? 'control-btn--off' : 'control-btn--on'}`}
        title={isScreenSharing ? 'Stop sharing screen' : 'Share screen'}
        aria-pressed={isScreenSharing}
      >
        <div className="control-btn__icon">
          {isScreenSharing ? <MonitorOff size={18} color="#2563eb" /> : <Monitor size={18} />}
        </div>
        <span className="control-btn__label">{isScreenSharing ? 'Stop Share' : 'Share Screen'}</span>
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
