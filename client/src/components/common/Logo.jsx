import React from 'react';

/**
 * Reusable AceMock Brand Logo & Emblem
 * Renders a crisp SVG emblem badge with dynamic gradient and wordmark.
 */
export default function Logo({ size = 'medium', className = '', showWordmark = true, variant = 'default' }) {
  const dimensions = {
    small:  { iconSize: 28, fontSize: '1.2rem', badgeSize: 32 },
    medium: { iconSize: 36, fontSize: '1.5rem', badgeSize: 42 },
    large:  { iconSize: 48, fontSize: '2rem',   badgeSize: 56 },
  }[size] || { iconSize: 36, fontSize: '1.5rem', badgeSize: 42 };

  return (
    <div className={`acemock-logo-brand ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
      <div
        className="acemock-logo-emblem"
        style={{
          width: dimensions.badgeSize,
          height: dimensions.badgeSize,
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #0ea5e9 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(99, 102, 241, 0.35)',
          flexShrink: 0,
        }}
      >
        <svg
          width={dimensions.iconSize * 0.65}
          height={dimensions.iconSize * 0.65}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Hexagon shield code brackets icon */}
          <path d="M12 2L2 7l10 5 10-5-10-5z" fill="rgba(255,255,255,0.2)" />
          <path d="m2 17 10 5 10-5" />
          <path d="m2 12 10 5 10-5" />
        </svg>
      </div>

      {showWordmark && (
        <span
          className="acemock-wordmark"
          style={{
            fontSize: dimensions.fontSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            fontFamily: 'var(--font-sans)',
            color: 'var(--text-primary)',
            display: 'inline-block',
          }}
        >
          AceMock
        </span>
      )}
    </div>
  );
}
