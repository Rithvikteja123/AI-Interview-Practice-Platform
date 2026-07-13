import { useEffect, useRef, useCallback, useState } from 'react';

// ─────────────────────────────────────────────────────────────
// useFaceMonitor — AceMock Step 4
// Uses @vladmandic/face-api for lightweight face detection.
// Detects:
//   - No face visible      → face_missing event
//   - Multiple faces       → multiple_faces event
//   - Looking away (yaw)   → attention_lost event
//
// Runs detection every 2 seconds on the local video stream.
// ─────────────────────────────────────────────────────────────

const DETECTION_INTERVAL = 2000;   // ms between frames
const DEBOUNCE_EVENTS    = 5000;   // don't fire same event within 5s
const MODEL_URL          = '/models';  // face-api model weights served from public/

export const useFaceMonitor = (videoRef, isActive, callbacks = {}) => {
  const { onFaceMissing, onMultipleFaces, onAttentionLost } = callbacks;

  const [faceCount, setFaceCount]       = useState(0);
  const [isAttentive, setIsAttentive]   = useState(true);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  const intervalRef    = useRef(null);
  const lastEventRef   = useRef({});
  const faceApiRef     = useRef(null);

  // ── Debounced event emitter ───────────────────────
  const emitOnce = useCallback((type, cb) => {
    const now = Date.now();
    if (now - (lastEventRef.current[type] || 0) < DEBOUNCE_EVENTS) return;
    lastEventRef.current[type] = now;
    cb?.();
  }, []);

  // ── Load models ───────────────────────────────────
  useEffect(() => {
    if (!isActive) return;
    let cancelled = false;

    const loadModels = async () => {
      try {
        // Dynamic import to avoid bundling face-api when not needed
        const faceapi = await import('@vladmandic/face-api');
        faceApiRef.current = faceapi;

        // Only load tiny models for speed
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
        ]);

        if (!cancelled) {
          setModelsLoaded(true);
          console.log('🧠 Face detection models loaded');
        }
      } catch (err) {
        console.warn('Face-api models failed to load:', err.message);
        // Graceful degradation — face monitoring just won't work
      }
    };

    loadModels();
    return () => { cancelled = true; };
  }, [isActive]);

  // ── Run detection loop ────────────────────────────
  useEffect(() => {
    if (!isActive || !modelsLoaded || !videoRef?.current) return;
    const faceapi = faceApiRef.current;
    if (!faceapi) return;

    const video = videoRef.current;

    intervalRef.current = setInterval(async () => {
      if (video.paused || video.ended || video.readyState < 2) return;

      try {
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 }))
          .withFaceLandmarks(true);

        const count = detections.length;
        setFaceCount(count);

        // No face
        if (count === 0) {
          setIsAttentive(false);
          emitOnce('face_missing', onFaceMissing);
        }
        // Multiple faces
        else if (count > 1) {
          emitOnce('multiple_faces', onMultipleFaces);
        }
        // Single face — check yaw
        else {
          setIsAttentive(true);
          const landmarks = detections[0].landmarks;
          const nose      = landmarks.getNose();
          const leftEye   = landmarks.getLeftEye();
          const rightEye  = landmarks.getRightEye();

          if (nose.length && leftEye.length && rightEye.length) {
            const noseTip   = nose[3]; // tip of nose
            const eyeCenter = {
              x: (leftEye[0].x + rightEye[3].x) / 2,
              y: (leftEye[0].y + rightEye[3].y) / 2,
            };
            const dx = Math.abs(noseTip.x - eyeCenter.x);
            // If nose tip is far from eye center → looking away
            const threshold = Math.abs(rightEye[3].x - leftEye[0].x) * 0.6;
            if (dx > threshold) {
              setIsAttentive(false);
              emitOnce('attention_lost', onAttentionLost);
            }
          }
        }
      } catch (err) {
        // Don't crash on detection errors
        console.warn('Face detection error:', err);
      }
    }, DETECTION_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, modelsLoaded, videoRef, emitOnce, onFaceMissing, onMultipleFaces, onAttentionLost]);

  return { faceCount, isAttentive, modelsLoaded };
};
