import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  onLight?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, onLight = false }) => {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm"
        style={{
          background: 'linear-gradient(135deg, #16a34a 0%, #0f6338 100%)',
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <path
            d="M4 17h5l3-8 4.5 14 3.5-9 2 3H28"
            stroke="#BEF264"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none min-w-0">
          <span
            className={`font-display text-[17px] font-extrabold tracking-tight whitespace-nowrap ${
              onLight ? 'text-[var(--fp-ink)]' : 'text-white'
            }`}
          >
            FitStreak{' '}
            <span className={onLight ? 'text-[var(--fp-accent)]' : 'text-lime-300'}>Pulse</span>
          </span>
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide whitespace-nowrap ${
              onLight ? 'text-[var(--fp-ink-subtle)]' : 'text-emerald-200/80'
            }`}
          >
            Move • Track • Achieve
          </span>
        </div>
      )}
    </div>
  );
};
