// ── EVENT TYPES ──────────────────────────────────────────────
// Single source of truth for all timeline / feed event types.
// Used by: InterviewContext, useEventFeed, EventFeedPanel, SocketContext.

export const EVENT_TYPES = {
  USER_JOINED:         'user_joined',
  USER_LEFT:           'user_left',
  INTERVIEW_STARTED:   'interview_started',
  INTERVIEW_ENDED:     'interview_ended',
  TAB_SWITCHED:        'tab_switched',
  MIC_MUTED:           'mic_muted',
  MIC_UNMUTED:         'mic_unmuted',
  CAMERA_OFF:          'camera_off',
  CAMERA_ON:           'camera_on',
  MESSAGE_SENT:        'message_sent',
  CODE_SNAPSHOT:       'code_snapshot',
  CONNECTION_LOST:     'connection_lost',
  CONNECTION_RESTORED: 'connection_restored',
};

// Human-readable labels for the event feed
export const EVENT_LABELS = {
  [EVENT_TYPES.USER_JOINED]:          'joined the room',
  [EVENT_TYPES.USER_LEFT]:            'left the room',
  [EVENT_TYPES.INTERVIEW_STARTED]:    'Interview started',
  [EVENT_TYPES.INTERVIEW_ENDED]:      'Interview ended',
  [EVENT_TYPES.TAB_SWITCHED]:         'switched tabs',
  [EVENT_TYPES.MIC_MUTED]:            'muted mic',
  [EVENT_TYPES.MIC_UNMUTED]:          'unmuted mic',
  [EVENT_TYPES.CAMERA_OFF]:           'turned off camera',
  [EVENT_TYPES.CAMERA_ON]:            'turned on camera',
  [EVENT_TYPES.MESSAGE_SENT]:         'sent a message',
  [EVENT_TYPES.CODE_SNAPSHOT]:        'code saved',
  [EVENT_TYPES.CONNECTION_LOST]:      'disconnected',
  [EVENT_TYPES.CONNECTION_RESTORED]:  'reconnected',
};

// Icon names (matched to lucide-react) per event type
export const EVENT_ICONS = {
  [EVENT_TYPES.USER_JOINED]:          'UserPlus',
  [EVENT_TYPES.USER_LEFT]:            'UserMinus',
  [EVENT_TYPES.INTERVIEW_STARTED]:    'Play',
  [EVENT_TYPES.INTERVIEW_ENDED]:      'Square',
  [EVENT_TYPES.TAB_SWITCHED]:         'Eye',
  [EVENT_TYPES.MIC_MUTED]:            'MicOff',
  [EVENT_TYPES.MIC_UNMUTED]:          'Mic',
  [EVENT_TYPES.CAMERA_OFF]:           'VideoOff',
  [EVENT_TYPES.CAMERA_ON]:            'Video',
  [EVENT_TYPES.MESSAGE_SENT]:         'MessageSquare',
  [EVENT_TYPES.CODE_SNAPSHOT]:        'Code2',
  [EVENT_TYPES.CONNECTION_LOST]:      'WifiOff',
  [EVENT_TYPES.CONNECTION_RESTORED]:  'Wifi',
};

// Severity mapping for color coding in the feed
export const EVENT_SEVERITY = {
  [EVENT_TYPES.USER_JOINED]:          'success',
  [EVENT_TYPES.USER_LEFT]:            'warning',
  [EVENT_TYPES.INTERVIEW_STARTED]:    'success',
  [EVENT_TYPES.INTERVIEW_ENDED]:      'info',
  [EVENT_TYPES.TAB_SWITCHED]:         'danger',
  [EVENT_TYPES.MIC_MUTED]:            'warning',
  [EVENT_TYPES.MIC_UNMUTED]:          'info',
  [EVENT_TYPES.CAMERA_OFF]:           'warning',
  [EVENT_TYPES.CAMERA_ON]:            'info',
  [EVENT_TYPES.MESSAGE_SENT]:         'info',
  [EVENT_TYPES.CODE_SNAPSHOT]:        'info',
  [EVENT_TYPES.CONNECTION_LOST]:      'danger',
  [EVENT_TYPES.CONNECTION_RESTORED]:  'success',
};
