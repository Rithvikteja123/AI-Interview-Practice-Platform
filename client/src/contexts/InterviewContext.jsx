import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { EVENT_TYPES } from '../types/events';

// ─────────────────────────────────────────────────────────────
// InterviewContext
// Central state hub for the interview session.
// Owns: room, session, user, media state, event feed.
// SocketContext still owns raw socket; this owns business logic.
// ─────────────────────────────────────────────────────────────

const InterviewContext = createContext(null);

export const useInterview = () => {
  const ctx = useContext(InterviewContext);
  if (!ctx) throw new Error('useInterview must be used within InterviewProvider');
  return ctx;
};

export const InterviewProvider = ({ children }) => {
  // ── Session State ──────────────────────────────────────────
  const [room, setRoom]       = useState(null);
  const [session, setSession] = useState(null);
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  // ── Media State (ready for WebRTC wiring in Step 4) ───────
  // Map<userId, { isMuted: bool, isCameraOff: bool, isSpeaking: bool }>
  const [mediaState, setMediaState] = useState({});

  const updateMediaState = useCallback((userId, patch) => {
    setMediaState(prev => ({
      ...prev,
      [userId]: { ...(prev[userId] || {}), ...patch },
    }));
  }, []);

  // ── Event Feed ─────────────────────────────────────────────
  const [events, setEvents] = useState([]);
  const eventIdRef = useRef(0);

  const addEvent = useCallback((type, userName = '', meta = {}) => {
    const event = {
      id:        ++eventIdRef.current,
      timestamp: new Date(),
      type,
      user:      userName,
      meta,
    };
    setEvents(prev => [...prev, event]);
    return event;
  }, []);

  // ── Action Loading State ───────────────────────────────────
  const [actionLoading, setActionLoading] = useState(false);

  const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

  // ── Room Actions ──────────────────────────────────────────
  const startInterview = async (roomCode) => {
    setActionLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res  = await fetch(`${API_URL}/api/rooms/start`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ roomCode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to start interview');
      setRoom(data.room);
      setSession(data.session);
      addEvent(EVENT_TYPES.INTERVIEW_STARTED, user?.name || 'Host');
      return data;
    } finally {
      setActionLoading(false);
    }
  };

  const endInterview = async (roomCode) => {
    setActionLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res  = await fetch(`${API_URL}/api/rooms/end`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ roomCode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to end interview');
      setRoom(data.room);
      setSession(data.session);
      addEvent(EVENT_TYPES.INTERVIEW_ENDED, user?.name || 'Host');
      return data;
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <InterviewContext.Provider
      value={{
        // Session
        room, setRoom,
        session, setSession,
        user, setUser,
        loading, setLoading,
        error, setError,
        // Media (WebRTC ready)
        mediaState,
        updateMediaState,
        // Event Feed
        events,
        addEvent,
        // Actions
        actionLoading,
        startInterview,
        endInterview,
        API_URL,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};
