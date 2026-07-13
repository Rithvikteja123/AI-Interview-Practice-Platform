import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

// Timer — moved to components/interview/, logic unchanged, styling polished

const Timer = ({ startedAt, endedAt, status }) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!startedAt || status === 'waiting') {
      setSeconds(0);
      return;
    }
    const start = new Date(startedAt).getTime();
    if (status === 'ended' && endedAt) {
      setSeconds(Math.max(0, Math.round((new Date(endedAt).getTime() - start) / 1000)));
      return;
    }
    const update = () => setSeconds(Math.max(0, Math.round((Date.now() - start) / 1000)));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt, endedAt, status]);

  const format = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  };

  const isRunning = status === 'active';
  const timeColor = seconds > 3600 ? '#ef4444' : seconds > 1800 ? '#f59e0b' : 'var(--text-primary)';

  return (
    <div className="timer-widget">
      <div className={`timer-icon-wrap ${isRunning ? 'timer-icon-wrap--pulse' : ''}`}>
        <Clock size={14} color={isRunning ? 'var(--accent)' : 'var(--text-muted)'} />
      </div>
      <span
        className="timer-display"
        style={{ color: timeColor }}
        aria-label={`Session time ${format(seconds)}`}
      >
        {format(seconds)}
      </span>
      {status === 'ended' && (
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>final</span>
      )}
    </div>
  );
};

export default Timer;
