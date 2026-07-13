import { useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import { useInterview } from '../contexts/InterviewContext';
import { EVENT_TYPES } from '../types/events';

// ─────────────────────────────────────────────────────────────
// useEventFeed
// Listens to socket + interview state changes and fires
// addEvent() for every meaningful action in the session.
// ─────────────────────────────────────────────────────────────

export const useEventFeed = (roomCode) => {
  const { socket }     = useSocket();
  const { addEvent, events } = useInterview();

  const emit = useCallback((type, user = '', meta = {}) => {
    addEvent(type, user, meta);
  }, [addEvent]);

  useEffect(() => {
    if (!socket || !roomCode) return;

    // User presence
    const onUserJoined = ({ participants }) => {
      const newest = participants[participants.length - 1];
      if (newest) emit(EVENT_TYPES.USER_JOINED, newest.name);
    };

    const onUserLeft = ({ leavingUser }) => {
      if (leavingUser) emit(EVENT_TYPES.USER_LEFT, leavingUser.name || 'A user');
    };

    // Messages
    const onReceiveMessage = ({ sender }) => {
      emit(EVENT_TYPES.MESSAGE_SENT, sender);
    };

    socket.on('user-joined',      onUserJoined);
    socket.on('user-left',        onUserLeft);
    socket.on('receive-message',  onReceiveMessage);

    return () => {
      socket.off('user-joined',     onUserJoined);
      socket.off('user-left',       onUserLeft);
      socket.off('receive-message', onReceiveMessage);
    };
  }, [socket, roomCode, emit]);

  // Tab visibility monitoring
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        const saved = JSON.parse(localStorage.getItem('user') || '{}');
        emit(EVENT_TYPES.TAB_SWITCHED, saved?.name || 'Candidate');
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [emit]);

  return { events, addEvent: emit };
};
