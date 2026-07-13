import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle } from 'lucide-react';

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const TrustScoreWidget = ({
  score = 100,
  scoreColor = '#22c55e',
  scoreLabel = 'Trusted',
  penalties = [],
}) => {
  const arcRef = useRef(null);
  const [showPenalties, setShowPenalties] = useState(false);

  useEffect(() => {
    if (!arcRef.current) return;
    const offset = CIRCUMFERENCE * (1 - score / 100);
    arcRef.current.style.strokeDashoffset = offset;
  }, [score]);

  // Group similar penalties for cleaner preview
  const tabSwitches = penalties.filter(p => p.type === 'tab_switch').length;

  return (
    <div
      className="trust-widget-container"
      onMouseEnter={() => setShowPenalties(true)}
      onMouseLeave={() => setShowPenalties(false)}
      id="trust-score-widget"
      style={{ position: 'relative' }}
    >
      <div className="focus-widget">
        {/* SVG Ring */}
        <svg width="48" height="48" className="focus-widget__ring">
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth="4"
          />
          <circle
            ref={arcRef}
            cx="24"
            cy="24"
            r={RADIUS}
            fill="none"
            stroke={scoreColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - score / 100)}
            transform="rotate(-90 24 24)"
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease' }}
          />
          <text
            x="24"
            y="28"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={scoreColor}
            fontFamily="'JetBrains Mono', monospace"
          >
            {score}
          </text>
        </svg>

        {/* Label */}
        <div className="focus-widget__label">
          <span className="focus-widget__title">Trust Score</span>
          <span className="focus-widget__status" style={{ color: scoreColor }}>{scoreLabel}</span>
        </div>

        {/* Tab switch badge */}
        {tabSwitches > 0 && (
          <div className="focus-widget__badge" title={`${tabSwitches} tab switch${tabSwitches > 1 ? 'es' : ''}`}>
            {tabSwitches}
          </div>
        )}
      </div>

      {/* Hover Dropdown showing all penalties */}
      {showPenalties && penalties.length > 0 && (
        <div className="trust-widget-dropdown glass">
          <div className="trust-dropdown-header">
            <ShieldAlert size={14} color={scoreColor} />
            <span>Activity Log</span>
          </div>
          <div className="trust-dropdown-list">
            {penalties.map((p, idx) => (
              <div key={idx} className="trust-dropdown-item">
                <AlertTriangle size={12} className="trust-alert-icon" />
                <div className="trust-item-info">
                  <span className="trust-item-type">
                    {p.type.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="trust-item-time">
                    {new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <span className="trust-item-penalty">-{p.amount}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrustScoreWidget;
