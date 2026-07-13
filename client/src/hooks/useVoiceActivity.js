import { useEffect, useRef, useState, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────
// useVoiceActivity — AceMock Step 4
// Uses AudioContext + AnalyserNode to detect voice activity.
// Returns isSpeaking boolean that updates ~10 times/second.
// Also broadcasts speaking state via socket.
// ─────────────────────────────────────────────────────────────

const VOLUME_THRESHOLD  = 15;   // RMS volume above which = "speaking"
const SMOOTHING         = 0.85;
const CHECK_INTERVAL_MS = 100;  // 10fps

export const useVoiceActivity = (stream, socket, roomCode, userId) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const contextRef   = useRef(null);
  const analyserRef  = useRef(null);
  const intervalRef  = useRef(null);
  const prevRef      = useRef(false);

  const startDetection = useCallback(() => {
    if (!stream) return;

    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack || !audioTrack.enabled) return;

    try {
      const ctx      = new (window.AudioContext || window.webkitAudioContext)();
      const source   = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize            = 512;
      analyser.smoothingTimeConstant = SMOOTHING;

      source.connect(analyser);
      contextRef.current  = ctx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      intervalRef.current = setInterval(() => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        // Compute RMS volume
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / dataArray.length);
        const speaking = rms > VOLUME_THRESHOLD;

        setIsSpeaking(speaking);

        // Only emit on state changes to avoid flooding
        if (speaking !== prevRef.current) {
          prevRef.current = speaking;
          if (socket && roomCode && userId) {
            socket.emit('user-speaking', { roomCode, userId, isSpeaking: speaking });
          }
        }
      }, CHECK_INTERVAL_MS);
    } catch (err) {
      console.warn('Voice activity detection failed:', err);
    }
  }, [stream, socket, roomCode, userId]);

  const stopDetection = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (contextRef.current && contextRef.current.state !== 'closed') {
      contextRef.current.close().catch(() => {});
      contextRef.current = null;
    }
    analyserRef.current = null;
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    startDetection();
    return stopDetection;
  }, [startDetection, stopDetection]);

  return { isSpeaking };
};
