import React, { useEffect, useCallback, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';

// Contexts & Hooks
import { useSocket }    from '../context/SocketContext';
import { useInterview } from '../contexts/InterviewContext';
import { useMedia }     from '../contexts/MediaContext';
import { useEventFeed } from '../hooks/useEventFeed';
import { useTrustScore } from '../hooks/useTrustScore';
import { useScreenMonitor } from '../hooks/useScreenMonitor';
import { useFaceMonitor } from '../hooks/useFaceMonitor';
import { useVoiceActivity } from '../hooks/useVoiceActivity';

// Layout
import Navbar from '../components/layout/Navbar';

// Interview Components
import ParticipantPanel from '../components/interview/ParticipantPanel';
import ProblemPanel     from '../components/interview/ProblemPanel';
import EvaluationPanel  from '../components/interview/EvaluationPanel';
import WaitingRoomPanel from '../components/interview/WaitingRoomPanel';
import AICopilotPanel   from '../components/interview/AICopilotPanel';
import CodeEditor       from '../components/interview/CodeEditor';
import VideoGrid        from '../components/interview/VideoGrid';
import ChatBox          from '../components/interview/ChatBox';
import ControlBar       from '../components/interview/ControlBar';
import EventFeedPanel   from '../components/interview/EventFeedPanel';
import PermissionModal  from '../components/interview/PermissionModal';
import MonitorAlert     from '../components/interview/MonitorAlert';

// ─────────────────────────────────────────────────────────────
// InterviewRoom — AceMock
// ─────────────────────────────────────────────────────────────

const InterviewRoom = () => {
  const { roomCode } = useParams();
  const navigate     = useNavigate();

  const { joinRoom, leaveRoom, participants, setCode, isConnected, typingUsers, socket, code } = useSocket();
  const {
    room, setRoom,
    session, setSession,
    user, setUser,
    loading, setLoading,
    error, setError,
    mediaState,
    updateMediaState,
    startInterview,
    endInterview,
    actionLoading,
    API_URL,
  } = useInterview();

  const {
    localStream,
    remoteStreams,
    isMuted,
    isCameraOff,
    isScreenSharing,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
    permissionState,
    requestMedia,
    announceReady,
  } = useMedia();

  const [skippedPermission, setSkippedPermission] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [pendingUsers, setPendingUsers] = useState([]);
  const alertIdRef = useRef(0);
  const localVideoRef = useRef(null);

  // Event feed + trust score
  const { events, addEvent } = useEventFeed(roomCode);
  const isActive      = room?.status === 'active';
  const hostId        = room?.host?._id || room?.host;
  const currentUserId = user?._id || user?.id;
  const isHost        = hostId === currentUserId;

  // Real-time trust score tracking (Candidate computes locally; host syncs via socket events)
  const trustScore = useTrustScore(isActive, isHost, socket);

  // Set window globals so MediaContext toggle methods can use username/roomCode
  useEffect(() => {
    if (user?.name) window.__acemock_user_name = user.name;
    if (roomCode) window.__acemock_room = roomCode;
  }, [user, roomCode]);

  // Screen activity monitoring (alt-tab, visiblity, fullscreen, clipboard)
  useScreenMonitor(
    isActive && !isHost,
    addEvent,
    socket,
    roomCode,
    user?.name
  );

  // Face-api monitoring (face-missing, multiple-faces, attention yaw detection)
  useFaceMonitor(
    localVideoRef,
    isActive && !isHost && !isCameraOff && localStream !== null,
    {
      onFaceMissing: () => {
        socket?.emit('monitoring-event', {
          roomCode,
          event: { type: 'face_missing', user: user?.name, meta: {} },
        });
      },
      onMultipleFaces: () => {
        socket?.emit('monitoring-event', {
          roomCode,
          event: { type: 'multiple_faces', user: user?.name, meta: {} },
        });
      },
      onAttentionLost: () => {
        socket?.emit('monitoring-event', {
          roomCode,
          event: { type: 'attention_lost', user: user?.name, meta: {} },
        });
      },
    }
  );

  // Voice activity detector
  const { isSpeaking: localIsSpeaking } = useVoiceActivity(
    localStream,
    socket,
    roomCode,
    currentUserId
  );

  // ── Floating alert trigger ──────────────────────────────
  const triggerAlert = useCallback((type, userName) => {
    setAlerts((prev) => {
      // Avoid duplicate alert flooding within 3 seconds
      if (prev.some(a => a.type === type && a.user === userName && Date.now() - a.timestamp < 3000)) {
        return prev;
      }
      return [
        ...prev,
        { id: ++alertIdRef.current, type, user: userName, timestamp: Date.now() },
      ];
    });
  }, []);

  // ── Sync monitoring events & user voice indicators ───────
  useEffect(() => {
    if (!socket) return;

    const handleUserSpeaking = ({ userId, isSpeaking }) => {
      updateMediaState(userId, { isSpeaking });
    };

    const handleMonitoringEvent = (event) => {
      const type = event.type || event.action;

      // Update media indicator states on the VideoCard if user toggled camera/mic
      const peer = participants.find(p => p.socketId === event.fromSocketId);
      if (peer) {
        if (type === 'mic_muted') {
          updateMediaState(peer.userId, { isMuted: true });
        } else if (type === 'mic_unmuted') {
          updateMediaState(peer.userId, { isMuted: false });
        } else if (type === 'camera_off') {
          updateMediaState(peer.userId, { isCameraOff: true });
        } else if (type === 'camera_on') {
          updateMediaState(peer.userId, { isCameraOff: false });
        }
      }

      // Add to floating alerts stack
      triggerAlert(type, event.user);
    };

    const handleProblemChanged = ({ currentProblemIndex }) => {
      setRoom(prev => prev ? { ...prev, currentProblemIndex } : null);
    };

    socket.on('user-speaking', handleUserSpeaking);
    socket.on('monitoring-event', handleMonitoringEvent);
    socket.on('problem-changed', handleProblemChanged);

    return () => {
      socket.off('user-speaking', handleUserSpeaking);
      socket.off('monitoring-event', handleMonitoringEvent);
      socket.off('problem-changed', handleProblemChanged);
    };
  }, [socket, participants, updateMediaState, triggerAlert]);

  // ── Load user and room on mount ──────────────────────────
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) { navigate('/'); return; }

    const currentUser = JSON.parse(savedUser);
    setUser(currentUser);

    const fetchRoom = async () => {
      const token = localStorage.getItem('token');
      try {
        const res  = await fetch(`${API_URL}/api/rooms/${roomCode}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Failed to load room');
        setRoom(data.room);
        setSession(data.session);
        const userRole = currentUser.role || (currentUser._id === (data.room?.host?._id || data.room?.host) ? 'interviewer' : 'candidate');
        joinRoom(roomCode, currentUser._id || currentUser.id, currentUser.name, userRole);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
    return () => leaveRoom(roomCode);
  }, [roomCode, navigate]);

  // ── Auto-request media on mount for smooth camera/mic start ──
  useEffect(() => {
    if (permissionState === 'prompt') {
      requestMedia();
    }
  }, [permissionState, requestMedia]);

  // ── Announce signaling ready when joined & media choice made ──
  useEffect(() => {
    if (!room || !isConnected) return;
    if (permissionState === 'granted' || permissionState === 'denied' || skippedPermission) {
      announceReady(roomCode);
    }
  }, [room, isConnected, permissionState, skippedPermission, announceReady, roomCode]);

  // ── Actions ──────────────────────────────────────────────
  const handleStart = async () => {
    try {
      await startInterview(roomCode);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 }, colors: ['#6366f1', '#8b5cf6', '#d946ef'] });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEnd = async () => {
    try {
      await endInterview(roomCode);
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#8b5cf6', '#22c55e', '#6366f1'] });
      if (isHost) {
        setShowEvaluationModal(true);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLeave = async () => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API_URL}/api/rooms/leave`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ roomCode }),
      });
    } catch (err) {
      console.error('Leave room error:', err);
    } finally {
      navigate('/');
    }
  };

  const handleSelectSnapshot = (snapshotCode) => {
    // If a snapshot is selected from the timeline, sync it to the editor
    setCode(snapshotCode);
  };

  // ── Waiting Room Handlers ──────────────────────────
  useEffect(() => {
    if (!socket || !isHost) return;
    
    const handleJoinRequest = ({ user, socketId }) => {
      setPendingUsers(prev => {
        if (prev.find(u => u._id === user._id || u.socketId === socketId)) return prev;
        return [...prev, { ...user, socketId }];
      });
    };
    
    socket.on('join-request', handleJoinRequest);
    return () => socket.off('join-request', handleJoinRequest);
  }, [socket, isHost]);

  const handleAdmit = (u) => {
    socket.emit('admit-participant', { roomCode, userId: u._id || u.id, socketId: u.socketId, hostId });
    setPendingUsers(prev => prev.filter(p => p.socketId !== u.socketId));
  };

  const handleReject = (u) => {
    socket.emit('reject-participant', { roomCode, userId: u._id || u.id, socketId: u.socketId, hostId });
    setPendingUsers(prev => prev.filter(p => p.socketId !== u.socketId));
  };

  const handleChangeProblem = (newIndex) => {
    if (socket && isConnected) {
      socket.emit('change-problem', { roomCode, problemIndex: newIndex });
    }
  };
  // Merge context-driven media status and stream mappings
  const mergedMediaState = {};
  participants.forEach(p => {
    const isLocal = p.userId === currentUserId;
    const stream = isLocal ? localStream : remoteStreams[p.socketId];
    const ms = mediaState[p.userId] || {};

    mergedMediaState[p.userId] = {
      isMuted: isLocal ? isMuted : (ms.isMuted !== undefined ? ms.isMuted : false),
      isCameraOff: isLocal ? isCameraOff : (ms.isCameraOff !== undefined ? ms.isCameraOff : (stream ? false : true)),
      isSpeaking: isLocal ? localIsSpeaking : (ms.isSpeaking !== undefined ? ms.isSpeaking : false),
      stream: stream || null,
    };
  });

  // ── Loading / Error states ───────────────────────────────
  if (loading) {
    return (
      <div className="room-loading-screen">
        <div className="room-loading-spinner" />
        <p>Synchronizing workspace…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="room-loading-screen">
        <div className="glass" style={{ padding: '2.5rem', textAlign: 'center', maxWidth: '400px' }}>
          <h3 style={{ color: '#ef4444', marginBottom: '1rem', fontWeight: 700 }}>Connection Error</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{error}</p>
          <button onClick={() => navigate('/')} className="gradient-btn">Return to Lobby</button>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-root">
      {/* ── Top Navbar ── */}
      <Navbar
        room={room}
        user={user}
        onLeave={handleLeave}
        onStart={handleStart}
        onEnd={handleEnd}
        loading={actionLoading}
        trustScore={trustScore}
        isConnected={isConnected}
      />
      
      {isHost && (
        <WaitingRoomPanel 
          pendingUsers={pendingUsers}
          onAdmit={handleAdmit}
          onReject={handleReject}
        />
      )}

      {/* ── Main 3-col grid ── */}
      <div className="workspace-main">
        {/* Col 1: Participants */}
        <ParticipantPanel
          participants={participants}
          room={room}
          session={session}
          typingUsers={typingUsers}
          mediaState={mergedMediaState}
        />

        {/* Col 2: Editor + ControlBar */}
        <div className="workspace-center">
          <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            {room?.problems?.length > 0 && (
              <div style={{ flex: '0 0 350px', borderRight: '1px solid var(--border-glow)', overflow: 'hidden' }}>
                <ProblemPanel 
                  problems={room.problems} 
                  currentProblemIndex={room.currentProblemIndex || 0} 
                  isHost={isHost}
                  onChangeProblem={handleChangeProblem}
                />
              </div>
            )}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <CodeEditor
                roomCode={roomCode}
                roomStatus={room?.status}
                timeline={session?.timeline}
                onSelectTimelineSnapshot={handleSelectSnapshot}
                recordActivity={trustScore.recordActivity}
                activeProblemId={room?.problems?.[room?.currentProblemIndex || 0]?._id}
                isHost={isHost}
                userRole={user?.role}
              />
            </div>
          </div>
          <ControlBar
            onLeave={handleLeave}
            onToggleMic={toggleMic}
            onToggleCamera={toggleCamera}
            onToggleScreenShare={toggleScreenShare}
            isMuted={isMuted}
            isCameraOff={isCameraOff}
            isScreenSharing={isScreenSharing}
          />
        </div>

        {/* Col 3: Video + Chat */}
        <div className="workspace-right">
          {isHost && (
            <AICopilotPanel 
              roomCode={roomCode} 
              getLatestCode={() => code} 
            />
          )}
          <VideoGrid
            participants={participants}
            mediaState={mergedMediaState}
            localUserId={currentUserId}
            localVideoRef={localVideoRef}
          />
          <ChatBox roomCode={roomCode} user={user} />
        </div>
      </div>

      {/* ── Bottom: Event Feed ── */}
      <div className="workspace-feed">
        <EventFeedPanel events={events} />
      </div>

      {/* Permission guide overlay */}
      {!isHost && permissionState !== 'granted' && !skippedPermission && (
        <PermissionModal
          onRequestMedia={requestMedia}
          permissionState={permissionState}
          onSkip={() => setSkippedPermission(true)}
        />
      )}

      {/* Evaluation modal for host */}
      {showEvaluationModal && isHost && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <EvaluationPanel 
            roomCode={roomCode} 
            session={session} 
            onClose={() => setShowEvaluationModal(false)} 
          />
        </div>
      )}

      {/* Floating real-time alert stack (Host/Interviewer only) */}
      {isHost && <MonitorAlert alerts={alerts} />}
    </div>
  );
};

export default InterviewRoom;
