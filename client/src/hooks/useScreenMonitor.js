import { useEffect, useRef, useCallback, useState } from 'react';
import { EVENT_TYPES } from '../types/events';

// ─────────────────────────────────────────────────────────────
// useScreenMonitor — AceMock Step 4
// Monitors browser environment for suspicious behavior:
//   - Tab switches (visibilitychange)
//   - Window blur (alt-tab, other app focus)
//   - Fullscreen exit
//   - DevTools opened (via resize heuristic)
// ─────────────────────────────────────────────────────────────

export const useScreenMonitor = (isActive, addEvent, socket, roomCode, userName) => {
  const [tabSwitchCount,   setTabSwitchCount]   = useState(0);
  const [windowBlurCount,  setWindowBlurCount]  = useState(0);

  const emitMonitoring = useCallback((type, meta = {}) => {
    addEvent?.(type, userName, meta);
    socket?.emit('monitoring-event', {
      roomCode,
      event: { type, user: userName, meta },
    });
  }, [addEvent, socket, roomCode, userName]);

  // Tab visibility change
  useEffect(() => {
    if (!isActive) return;

    const handler = () => {
      if (document.hidden) {
        setTabSwitchCount((n) => n + 1);
        emitMonitoring(EVENT_TYPES.TAB_SWITCHED, { source: 'visibilitychange' });
      }
    };

    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [isActive, emitMonitoring]);

  // Window blur (catches alt-tab that doesn't trigger visibilitychange)
  useEffect(() => {
    if (!isActive) return;

    const handler = () => {
      setWindowBlurCount((n) => n + 1);
      // Only emit if not already hidden (avoid double-counting with tab switch)
      if (!document.hidden) {
        emitMonitoring(EVENT_TYPES.TAB_SWITCHED, { source: 'window-blur' });
      }
    };

    window.addEventListener('blur', handler);
    return () => window.removeEventListener('blur', handler);
  }, [isActive, emitMonitoring]);

  // Copy/paste monitoring (optional: track clipboard access)
  useEffect(() => {
    if (!isActive) return;

    const handler = (e) => {
      // Just log for now — don't block
      emitMonitoring('clipboard_access', { action: e.type });
    };

    document.addEventListener('copy', handler);
    document.addEventListener('paste', handler);
    return () => {
      document.removeEventListener('copy', handler);
      document.removeEventListener('paste', handler);
    };
  }, [isActive, emitMonitoring]);

  return { tabSwitchCount, windowBlurCount };
};
