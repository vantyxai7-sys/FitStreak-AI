import React from 'react';

interface ProgressRingProps {
  percent: number; // 0..100
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSublabel?: string;
  trackColor?: string;
  progressColor?: string;
  textClassName?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 160,
  strokeWidth = 14,
  centerLabel,
  centerSublabel,
  trackColor = 'var(--fp-surface-hover)',
  progressColor = 'var(--fp-accent)',
  textClassName,
}) => {
  const safePercent = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safePercent / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(safePercent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={centerLabel ? `${centerLabel} ${centerSublabel ?? ''}`.trim() : `${Math.round(safePercent)}% complete`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={
            textClassName ??
            'font-display text-3xl font-extrabold tracking-tight text-[var(--fp-ink)] tabular-nums'
          }
        >
          {centerLabel ?? `${Math.round(safePercent)}%`}
        </span>
        {centerSublabel && (
          <span className="mt-1 text-xs font-medium text-[var(--fp-ink-muted)]">
            {centerSublabel}
          </span>
        )}
      </div>
    </div>
  );
};
