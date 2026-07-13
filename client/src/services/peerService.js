// ─────────────────────────────────────────────────────────────
// peerService.js — AceMock
// Factory for creating and managing RTCPeerConnections.
// Uses native WebRTC — no external libraries.
// ─────────────────────────────────────────────────────────────

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

/**
 * Creates a new RTCPeerConnection with event callbacks wired.
 *
 * @param {Object} opts
 * @param {Function} opts.onTrack        — (event) => {} fires when remote track arrives
 * @param {Function} opts.onIceCandidate — (candidate) => {} fires when local ICE candidate generated
 * @param {Function} opts.onStateChange  — (state) => {} fires on connection state changes
 * @returns {RTCPeerConnection}
 */
export const createPeer = ({ onTrack, onIceCandidate, onStateChange }) => {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

  pc.ontrack = (event) => {
    onTrack?.(event);
  };

  pc.onicecandidate = (event) => {
    if (event.candidate) {
      onIceCandidate?.(event.candidate);
    }
  };

  pc.onconnectionstatechange = () => {
    onStateChange?.(pc.connectionState);
  };

  pc.oniceconnectionstatechange = () => {
    // Auto-close on failure
    if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
      onStateChange?.('disconnected');
    }
  };

  return pc;
};

/**
 * Creates an SDP offer and sets it as local description.
 */
export const createOffer = async (pc) => {
  const offer = await pc.createOffer({
    offerToReceiveAudio: true,
    offerToReceiveVideo: true,
  });
  await pc.setLocalDescription(offer);
  return offer;
};

/**
 * Creates an SDP answer and sets it as local description.
 */
export const createAnswer = async (pc) => {
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  return answer;
};

/**
 * Adds local media tracks to the connection.
 */
export const addStreamToPeer = (pc, stream) => {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    // Avoid duplicate tracks
    const senders = pc.getSenders();
    const existing = senders.find((s) => s.track?.kind === track.kind);
    if (existing) {
      existing.replaceTrack(track);
    } else {
      pc.addTrack(track, stream);
    }
  });
};

/**
 * Cleanly closes a peer connection and releases resources.
 */
export const destroyPeer = (pc) => {
  if (!pc) return;
  pc.ontrack = null;
  pc.onicecandidate = null;
  pc.onconnectionstatechange = null;
  pc.oniceconnectionstatechange = null;
  pc.getSenders().forEach((sender) => {
    try { pc.removeTrack(sender); } catch (e) { /* already closed */ }
  });
  pc.close();
};
