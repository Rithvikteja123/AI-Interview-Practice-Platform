import { useState, useEffect, useRef, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────
// useTrustScore — AceMock Step 4
// Replaces useFocusScore. Upgraded penalty table:
//
// | Event               | Penalty |
// |---------------------|---------|
// | Tab switch          | -5      |
// | Face missing        | -10     |
// | Multiple faces      | -20     |
// | Attention lost      | -5      |
// | Mic muted           | -5      |
// | Camera off          | -10     |
// | Screen share stop   | -20     |
// | Clipboard access    | -3      |
// | Typing idle (>30s)  | -0.03/s |
//
// Trust Score = max(0, 100 - sum(penalties))
// ─────────────────────────────────────────────────────────────

const IDLE_THRESHOLD_S = 30;

export const useTrustScore = (isActive = false, isHost = false, socket = null) => {
  const [penalties,    setPenalties]    = useState([]);
  const [idleSeconds,  setIdleSeconds]  = useState(0);
  const [score,        setScore]        = useState(100);

  const lastActivityRef = useRef(Date.now());
  const idleIntervalRef = useRef(null);

  // ── Recompute score whenever penalties or idle changes ───
  useEffect(() => {
    const fixed = penalties.reduce((sum, p) => sum + p.amount, 0);
    const idle  = Math.min(idleSeconds * 0.03, 15);
    const raw   = 100 - fixed - idle;
    setScore(Math.max(0, Math.min(100, Math.round(raw))));
  }, [penalties, idleSeconds]);

  // ── Add a penalty ───────────────────────────────────────
  const addPenalty = useCallback((type, amount) => {
    if (!isActive) return;
    setPenalties((prev) => [...prev, { type, amount, time: Date.now() }]);
  }, [isActive]);

  // ── Listen to monitoring events from socket ──
  useEffect(() => {
    if (!isActive || !socket) return;

    const handleMonitoringEvent = (event) => {
      // Find the penalty amount matching type
      const penaltyMap = {
        tab_switch: 5,
        face_missing: 10,
        multi_faces: 20,
        attention_lost: 5,
        mic_muted: 5,
        camera_off: 10,
        clipboard: 3,
        screen_share_stop: 20,
      };
      
      const type = event.type || event.action;
      const amount = penaltyMap[type] || 0;
      if (amount > 0) {
        addPenalty(type, amount);
      }
    };

    socket.on('monitoring-event', handleMonitoringEvent);
    return () => {
      socket.off('monitoring-event', handleMonitoringEvent);
    };
  }, [isActive, socket, addPenalty]);

  // ── Idle monitor ────────────────────────────────────────
  useEffect(() => {
    if (!isActive || isHost) return; // Host doesn't idle track themselves
    idleIntervalRef.current = setInterval(() => {
      const idleSecs = (Date.now() - lastActivityRef.current) / 1000;
      setIdleSeconds(idleSecs > IDLE_THRESHOLD_S ? Math.round(idleSecs - IDLE_THRESHOLD_S) : 0);
    }, 1000);
    return () => clearInterval(idleIntervalRef.current);
  }, [isActive, isHost]);

  // ── Record activity (called on keystrokes, clicks) ──────
  const recordActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  // ── Penalty shortcuts ───────────────────────────────────
  const penaltyTabSwitch     = useCallback(() => addPenalty('tab_switch',    5),  [addPenalty]);
  const penaltyFaceMissing   = useCallback(() => addPenalty('face_missing',  10), [addPenalty]);
  const penaltyMultipleFaces = useCallback(() => addPenalty('multi_faces',   20), [addPenalty]);
  const penaltyAttentionLost = useCallback(() => addPenalty('attention_lost', 5), [addPenalty]);
  const penaltyMicMuted      = useCallback(() => addPenalty('mic_muted',      5), [addPenalty]);
  const penaltyCameraOff     = useCallback(() => addPenalty('camera_off',    10), [addPenalty]);
  const penaltyClipboard     = useCallback(() => addPenalty('clipboard',      3), [addPenalty]);

  // Color/label for UI
  const scoreColor = score >= 85 ? '#22c55e'
                   : score >= 65 ? '#f59e0b'
                   : '#ef4444';

  const scoreLabel = score >= 85 ? 'Trusted'
                   : score >= 65 ? 'Caution'
                   : score >= 40 ? 'Suspicious'
                   : 'Flagged';

  return {
    score,
    scoreColor,
    scoreLabel,
    penalties,
    tabSwitches: penalties.filter((p) => p.type === 'tab_switch').length,
    recordActivity,
    addPenalty,
    penaltyTabSwitch,
    penaltyFaceMissing,
    penaltyMultipleFaces,
    penaltyAttentionLost,
    penaltyMicMuted,
    penaltyCameraOff,
    penaltyClipboard,
  };
};
