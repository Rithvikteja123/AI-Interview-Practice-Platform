import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useInterview } from '../contexts/InterviewContext';
import {
  createPeer, createOffer, createAnswer,
  addStreamToPeer, destroyPeer,
} from '../services/peerService';

// ─────────────────────────────────────────────────────────────
// MediaContext — AceMock Step 4
// Central owner of:
//   - Local camera/mic MediaStream (getUserMedia)
//   - RTCPeerConnections per remote peer
//   - Remote MediaStreams
//   - Mic/Camera toggle state
//   - Feeds InterviewContext.updateMediaState for UI reactivity
// ─────────────────────────────────────────────────────────────

const MediaContext = createContext(null);

export const useMedia = () => {
  const ctx = useContext(MediaContext);
  if (!ctx) throw new Error('useMedia must be used within MediaProvider');
  return ctx;
};

export const MediaProvider = ({ children }) => {
  const { socket }        = useSocket();
  const { updateMediaState } = useInterview();

  // ── Local stream ──────────────────────────────────
  const [localStream,  setLocalStream]  = useState(null);
  const [isMuted,      setIsMuted]      = useState(false);
  const [isCameraOff,  setIsCameraOff]  = useState(false);
  const [permissionState, setPermissionState] = useState('prompt'); // prompt | granted | denied

  // ── Remote streams: Map<socketId, MediaStream> ───
  const [remoteStreams, setRemoteStreams] = useState({});

  // ── Peer connections: Map<socketId, RTCPeerConnection>
  const peersRef = useRef({});

  // ── Acquire local media ───────────────────────────
  const requestMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 360, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      setLocalStream(stream);
      setPermissionState('granted');
      return stream;
    } catch (err) {
      console.error('Media permission denied:', err);
      setPermissionState('denied');
      return null;
    }
  }, []);

  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenTrackRef = useRef(null);

  // ── Stop all local tracks ─────────────────────────
  const stopMedia = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
    }
  }, [localStream]);

  // ── Toggle mic ────────────────────────────────────
  const toggleMic = useCallback(() => {
    if (!localStream) return;
    const audioTrack = localStream.getAudioTracks()[0];
    if (!audioTrack) return;
    const next = !audioTrack.enabled;
    audioTrack.enabled = next;
    setIsMuted(!next);
  }, [localStream]);

  // ── Toggle camera ─────────────────────────────────
  const toggleCamera = useCallback(() => {
    if (!localStream) return;
    const videoTrack = localStream.getVideoTracks()[0];
    if (!videoTrack) return;
    const next = !videoTrack.enabled;
    videoTrack.enabled = next;
    setIsCameraOff(!next);
  }, [localStream]);

  // ── Toggle Screen Sharing ─────────────────────────
  const toggleScreenShare = useCallback(async () => {
    if (!localStream) return;

    if (isScreenSharing) {
      // Stop screen sharing, revert to camera
      if (screenTrackRef.current) {
        screenTrackRef.current.stop();
        screenTrackRef.current = null;
      }
      setIsScreenSharing(false);
      const camTrack = localStream.getVideoTracks()[0];
      if (camTrack) camTrack.enabled = !isCameraOff;
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        screenTrackRef.current = screenTrack;
        setIsScreenSharing(true);

        screenTrack.onended = () => {
          setIsScreenSharing(false);
          screenTrackRef.current = null;
          const camTrack = localStream.getVideoTracks()[0];
          if (camTrack) camTrack.enabled = !isCameraOff;
        };

        // Replace track in peer connections
        Object.values(peersRef.current).forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (sender) sender.replaceTrack(screenTrack);
        });
      } catch (err) {
        console.warn('Screen share cancelled or error:', err);
      }
    }
  }, [localStream, isScreenSharing, isCameraOff]);

  // ── Create peer connection for a remote socket ────
  const createPeerForSocket = useCallback((remoteSocketId, localMediaStream, isInitiator) => {
    // Don't duplicate
    if (peersRef.current[remoteSocketId]) return peersRef.current[remoteSocketId];

    const pc = createPeer({
      onTrack: (event) => {
        const [remoteStream] = event.streams;
        if (remoteStream) {
          setRemoteStreams((prev) => ({ ...prev, [remoteSocketId]: remoteStream }));
        }
      },
      onIceCandidate: (candidate) => {
        socket.emit('webrtc-ice-candidate', {
          roomCode: window.__acemock_room || '',
          candidate,
          targetSocketId: remoteSocketId,
        });
      },
      onStateChange: (state) => {
        console.log(`Peer ${remoteSocketId} state: ${state}`);
        if (state === 'disconnected' || state === 'failed' || state === 'closed') {
          destroyPeer(peersRef.current[remoteSocketId]);
          delete peersRef.current[remoteSocketId];
          setRemoteStreams((prev) => {
            const next = { ...prev };
            delete next[remoteSocketId];
            return next;
          });
        }
      },
    });

    // Add local tracks to this peer connection
    if (localMediaStream) {
      addStreamToPeer(pc, localMediaStream);
    }

    peersRef.current[remoteSocketId] = pc;

    // If initiator, create and send offer
    if (isInitiator) {
      (async () => {
        const offer = await createOffer(pc);
        socket.emit('webrtc-offer', {
          roomCode: window.__acemock_room || '',
          offer,
          targetSocketId: remoteSocketId,
        });
      })();
    }

    return pc;
  }, [socket]);

  // ── Socket signaling listeners ────────────────────
  useEffect(() => {
    if (!socket) return;

    // A new peer announced itself — we initiate connection
    const handlePeerJoined = ({ socketId }) => {
      if (localStream) {
        createPeerForSocket(socketId, localStream, true);
      }
    };

    // Received an offer — create peer, set remote desc, send answer
    const handleOffer = async ({ offer, fromSocketId }) => {
      const pc = createPeerForSocket(fromSocketId, localStream, false);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await createAnswer(pc);
      socket.emit('webrtc-answer', {
        roomCode: window.__acemock_room || '',
        answer,
        targetSocketId: fromSocketId,
      });
    };

    // Received an answer — set remote desc
    const handleAnswer = async ({ answer, fromSocketId }) => {
      const pc = peersRef.current[fromSocketId];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    };

    // Received an ICE candidate
    const handleIce = async ({ candidate, fromSocketId }) => {
      const pc = peersRef.current[fromSocketId];
      if (pc && candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.warn('ICE candidate error:', e);
        }
      }
    };

    socket.on('webrtc-peer-joined', handlePeerJoined);
    socket.on('webrtc-offer',       handleOffer);
    socket.on('webrtc-answer',      handleAnswer);
    socket.on('webrtc-ice-candidate', handleIce);

    return () => {
      socket.off('webrtc-peer-joined', handlePeerJoined);
      socket.off('webrtc-offer',       handleOffer);
      socket.off('webrtc-answer',      handleAnswer);
      socket.off('webrtc-ice-candidate', handleIce);
    };
  }, [socket, localStream, createPeerForSocket]);

  // ── Cleanup on unmount ────────────────────────────
  useEffect(() => {
    return () => {
      Object.values(peersRef.current).forEach(destroyPeer);
      peersRef.current = {};
    };
  }, []);

  // ── Announce readiness to room ────────────────────
  const announceReady = useCallback((roomCode) => {
    window.__acemock_room = roomCode;
    socket.emit('webrtc-ready', { roomCode });
  }, [socket]);

  return (
    <MediaContext.Provider
      value={{
        localStream,
        remoteStreams,
        isMuted,
        isCameraOff,
        isScreenSharing,
        permissionState,
        requestMedia,
        stopMedia,
        toggleMic,
        toggleCamera,
        toggleScreenShare,
        announceReady,
      }}
    >
      {children}
    </MediaContext.Provider>
  );
};
