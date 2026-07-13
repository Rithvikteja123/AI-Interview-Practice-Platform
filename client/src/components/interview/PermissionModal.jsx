import React, { useState } from 'react';
import { Video, Mic, AlertTriangle, RefreshCw, Shield } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// PermissionModal — AceMock Step 4
// Beautiful modal that guides users through camera + mic access.
// Shows current permission state and retry logic.
// Renders as a fullscreen overlay when permission is needed.
// ─────────────────────────────────────────────────────────────

const PermissionModal = ({ onRequestMedia, permissionState, onSkip }) => {
  const [isRequesting, setIsRequesting] = useState(false);

  if (permissionState === 'granted') return null;

  const handleRequest = async () => {
    setIsRequesting(true);
    await onRequestMedia();
    setIsRequesting(false);
  };

  const isDenied = permissionState === 'denied';

  return (
    <div className="permission-overlay" role="dialog" aria-label="Camera and microphone access">
      <div className="permission-modal glass">
        {/* Icon */}
        <div className="permission-modal__icon-wrap">
          {isDenied
            ? <AlertTriangle size={32} color="var(--danger)" />
            : <Shield size={32} color="var(--primary)" />
          }
        </div>

        {/* Title */}
        <h2 className="permission-modal__title">
          {isDenied ? 'Permission Denied' : 'Camera & Microphone Access'}
        </h2>

        {/* Body */}
        <p className="permission-modal__desc">
          {isDenied ? (
            <>
              AceMock needs camera and microphone access for video interviews.
              Please enable them in your browser settings and try again.
            </>
          ) : (
            <>
              To join the video interview, AceMock needs access to your
              camera and microphone. Your privacy is respected — video is
              peer-to-peer and not stored on our servers.
            </>
          )}
        </p>

        {/* Feature pills */}
        <div className="permission-modal__features">
          <div className="permission-pill">
            <Video size={14} />
            <span>Live video</span>
          </div>
          <div className="permission-pill">
            <Mic size={14} />
            <span>Voice activity</span>
          </div>
          <div className="permission-pill">
            <Shield size={14} />
            <span>P2P encrypted</span>
          </div>
        </div>

        {/* Actions */}
        <div className="permission-modal__actions">
          <button
            className="gradient-btn"
            onClick={handleRequest}
            disabled={isRequesting}
            style={{ width: '100%', justifyContent: 'center' }}
            id="btn-grant-media"
          >
            {isRequesting ? (
              <><RefreshCw size={16} className="spin" /> Requesting…</>
            ) : isDenied ? (
              <><RefreshCw size={16} /> Try Again</>
            ) : (
              <><Video size={16} /> Allow Camera & Mic</>
            )}
          </button>

          <button
            className="secondary-btn"
            onClick={onSkip}
            style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
            id="btn-skip-media"
          >
            Continue without video
          </button>
        </div>
      </div>
    </div>
  );
};

export default PermissionModal;
