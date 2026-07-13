import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const Timer = ({ startedAt, endedAt, status }) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!startedAt || status === 'waiting') {
      setSeconds(0);
      return;
    }

    const start = new Date(startedAt).getTime();

    // If session ended, fix time to absolute duration
    if (status === 'ended' && endedAt) {
      const end = new Date(endedAt).getTime();
      setSeconds(Math.max(0, Math.round((end - start) / 1000)));
      return;
    }

    const updateTimer = () => {
      const now = Date.now();
      setSeconds(Math.max(0, Math.round((now - start) / 1000)));
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);
  }, [startedAt, endedAt, status]);

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (num) => String(num).padStart(2, '0');

    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
      <Clock size={16} color="#94a3b8" />
      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
        {formatTime(seconds)}
      </span>
    </div>
  );
};

export default Timer;
