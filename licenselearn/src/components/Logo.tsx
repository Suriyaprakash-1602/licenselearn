import React from 'react';

export const Logo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="ll-logo">
      <svg viewBox="0 0 48 48" width={compact ? 36 : 44} height={compact ? 36 : 44} aria-hidden="true">
        <defs>
          <linearGradient id="llShieldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0B1B3B" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <path d="M24 3 L42 10 L42 24 C42 35 33 43 24 46 C15 43 6 35 6 24 L6 10 Z" fill="url(#llShieldGrad)" stroke="#F5B800" strokeWidth="2.5" />
        {/* Road curve */}
        <path d="M16 37 L21 15 L27 15 L32 37 Z" fill="#334155" />
        <line x1="24" y1="18" x2="24" y2="23" stroke="#F5B800" strokeWidth="2" strokeLinecap="round" />
        <line x1="24" y1="27" x2="24" y2="33" stroke="#F5B800" strokeWidth="2" strokeLinecap="round" />
        {/* Traffic green dot */}
        <circle cx="24" cy="11" r="2.8" fill="#10B981" />
      </svg>
      <div className="ll-logo-text">
        <span className="ll-brand">
          License<span>Learn</span>
        </span>
        {!compact && <span className="ll-tagline">Learn. Practice. Drive.</span>}
      </div>
    </div>
  );
};
