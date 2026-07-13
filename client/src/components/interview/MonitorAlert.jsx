import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, X, Eye, MicOff, VideoOff, UserX, Users } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// MonitorAlert — AceMock Step 4
// Floating alert that appears on monitoring events.
// Severity: warning (yellow) or danger (red).
// Auto-dismisses after 4 seconds with smooth animation.
// ─────────────────────────────────────────────────────────────

const ALERT_DURATION = 4000;

const ALERT_CONFIG = {
  tab_switched:    { icon: Eye,       severity: 'warning', label: 'Tab Switch Detected' },
  face_missing:    { icon: UserX,     severity: 'danger',  label: 'Face Not Detected' },
  multiple_faces:  { icon: Users,     severity: 'danger',  label: 'Multiple Faces Detected' },
  attention_lost:  { icon: Eye,       severity: 'warning', label: 'Attention Lost' },
  mic_muted:       { icon: MicOff,    severity: 'warning', label: 'Microphone Muted' },
  camera_off:      { icon: VideoOff,  severity: 'warning', label: 'Camera Off' },
  clipboard_access: { icon: AlertTriangle, severity: 'warning', label: 'Clipboard Access' },
};

const MonitorAlert = ({ alerts = [] }) => {
  const [visibleAlerts, setVisibleAlerts] = useState([]);

  // Add new alerts to visible queue
  useEffect(() => {
    if (alerts.length === 0) return;
    const latest = alerts[alerts.length - 1];

    setVisibleAlerts((prev) => {
      // Don't show duplicates in rapid succession
      if (prev.length > 0 && prev[prev.length - 1].id === latest.id) return prev;
      return [...prev.slice(-3), latest]; // keep max 4
    });

    // Auto-dismiss after duration
    const timer = setTimeout(() => {
      setVisibleAlerts((prev) => prev.filter((a) => a.id !== latest.id));
    }, ALERT_DURATION);

    return () => clearTimeout(timer);
  }, [alerts.length]);

  const dismiss = useCallback((id) => {
    setVisibleAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="monitor-alert-stack" aria-live="polite">
      {visibleAlerts.map((alert) => {
        const config = ALERT_CONFIG[alert.type] || {
          icon: AlertTriangle,
          severity: 'warning',
          label: alert.type,
        };
        const Icon = config.icon;

        return (
          <div
            key={alert.id}
            className={`monitor-alert monitor-alert--${config.severity}`}
            role="alert"
          >
            <div className="monitor-alert__icon">
              <Icon size={16} />
            </div>
            <div className="monitor-alert__content">
              <span className="monitor-alert__label">{config.label}</span>
              {alert.user && (
                <span className="monitor-alert__user">{alert.user}</span>
              )}
            </div>
            <button
              className="monitor-alert__close"
              onClick={() => dismiss(alert.id)}
              aria-label="Dismiss alert"
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default MonitorAlert;
