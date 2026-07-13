import React, { useRef, useEffect } from 'react';
import {
  UserPlus, UserMinus, Play, Square, Eye,
  MicOff, Mic, VideoOff, Video, MessageSquare,
  Code2, WifiOff, Wifi, Activity
} from 'lucide-react';
import { EVENT_TYPES, EVENT_LABELS, EVENT_SEVERITY } from '../../types/events';

// ─────────────────────────────────────────────────────────────
// EventFeedPanel
// Live vertical timeline — every session event rendered as a
// card with icon, user, time, and severity color.
// ─────────────────────────────────────────────────────────────

const ICON_MAP = {
  [EVENT_TYPES.USER_JOINED]:          UserPlus,
  [EVENT_TYPES.USER_LEFT]:            UserMinus,
  [EVENT_TYPES.INTERVIEW_STARTED]:    Play,
  [EVENT_TYPES.INTERVIEW_ENDED]:      Square,
  [EVENT_TYPES.TAB_SWITCHED]:         Eye,
  [EVENT_TYPES.MIC_MUTED]:            MicOff,
  [EVENT_TYPES.MIC_UNMUTED]:          Mic,
  [EVENT_TYPES.CAMERA_OFF]:           VideoOff,
  [EVENT_TYPES.CAMERA_ON]:            Video,
  [EVENT_TYPES.MESSAGE_SENT]:         MessageSquare,
  [EVENT_TYPES.CODE_SNAPSHOT]:        Code2,
  [EVENT_TYPES.CONNECTION_LOST]:      WifiOff,
  [EVENT_TYPES.CONNECTION_RESTORED]:  Wifi,
};

const SEVERITY_COLORS = {
  success: { bg: 'rgba(20,184,166,0.12)',  border: 'rgba(20,184,166,0.3)',  icon: '#14b8a6' },
  warning: { bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.3)',  icon: '#f59e0b' },
  danger:  { bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.3)',   icon: '#ef4444' },
  info:    { bg: 'rgba(99,102,241,0.10)',  border: 'rgba(99,102,241,0.25)', icon: '#6366f1' },
};

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

const EventEntry = ({ event }) => {
  const Icon     = ICON_MAP[event.type]  || Activity;
  const severity = EVENT_SEVERITY[event.type] || 'info';
  const colors   = SEVERITY_COLORS[severity];
  const label    = EVENT_LABELS[event.type]  || event.type;

  return (
    <div
      className="event-entry"
      style={{ '--event-bg': colors.bg, '--event-border': colors.border }}
    >
      <div className="event-entry__icon" style={{ color: colors.icon }}>
        <Icon size={13} />
      </div>
      <div className="event-entry__body">
        <p className="event-entry__text">
          {event.user && <strong>{event.user} </strong>}
          {label}
        </p>
        <span className="event-entry__time">{formatTime(event.timestamp)}</span>
      </div>
    </div>
  );
};

const EventFeedPanel = ({ events = [] }) => {
  const bottomRef = useRef(null);

  // Auto-scroll to newest event
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events.length]);

  return (
    <section className="event-feed-panel" aria-label="Live event feed">
      <div className="event-feed-panel__header">
        <Activity size={14} color="var(--primary)" />
        <span>Live Events</span>
        <span className="event-feed-panel__count">{events.length}</span>
      </div>

      <div className="event-feed-panel__list">
        {events.length === 0 ? (
          <p className="event-feed-panel__empty">Events will appear here when the session begins.</p>
        ) : (
          events.map(ev => <EventEntry key={ev.id} event={ev} />)
        )}
        <div ref={bottomRef} />
      </div>
    </section>
  );
};

export default EventFeedPanel;
