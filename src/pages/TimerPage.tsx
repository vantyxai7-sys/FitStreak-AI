import React from 'react';
import { ArrowRight, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { ACTIVITY_META, ACTIVITY_TYPES, type ActivityType, type TimerState } from '../types';
import { formatTimerDisplay } from '../utils/date';
import { ActivityIcon } from '../components/ui/ActivityIcon';

interface TimerPageProps {
  timer: TimerState;
  liveSeconds: number;
  isDark: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSelectActivity: (type: ActivityType) => void;
  onSaveDirectly: (minutes: number, type: ActivityType) => void;
  onUseInLogForm: (minutes: number, type: ActivityType) => void;
}

export const TimerPage: React.FC<TimerPageProps> = ({
  timer,
  liveSeconds,
  isDark,
  onStart,
  onPause,
  onReset,
  onSelectActivity,
  onSaveDirectly,
  onUseInLogForm,
}) => {
  const wholeSeconds = Math.floor(liveSeconds);
  const rawRounded = Math.round(wholeSeconds / 60);
  const roundedMinutes = Math.min(480, Math.max(1, rawRounded));
  const isRoundedUp = wholeSeconds >= 1 && wholeSeconds < 60;
  const isCapped = rawRounded > 480;
  const hasElapsed = wholeSeconds >= 1;

  // Dial fills smoothly over each 60-second minute cycle (matches workout timer visual)
  const secondsInCycle = liveSeconds % 60;
  const ringProgress = timer.isRunning
    ? (secondsInCycle / 60) * 100
    : hasElapsed
      ? (secondsInCycle / 60) * 100 || 100
      : 0;

  const size = 244;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (ringProgress / 100) * circumference;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
          Workout Timer
        </h1>
        <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
          Time a live session. Your timer keeps running accurately while you browse other pages.
        </p>
      </header>

      <div className="fp-card p-6 sm:p-8">
        {/* Activity picker */}
        <div>
          <span className="block text-center text-xs font-semibold text-[var(--fp-ink-subtle)]">
            Choose activity
          </span>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {ACTIVITY_TYPES.map((item) => {
              const meta = ACTIVITY_META[item];
              const selected = timer.activityType === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectActivity(item)}
                  className={`fp-focus inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selected
                      ? 'border-[var(--fp-accent)] bg-[var(--fp-accent)] text-white shadow-xs'
                      : 'border-[var(--fp-border)] bg-[var(--fp-surface-soft)] text-[var(--fp-ink)] hover:border-[var(--fp-border-strong)]'
                  }`}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full"
                    style={
                      selected
                        ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }
                        : {
                            backgroundColor: isDark ? meta.darkSoftBg : meta.softBg,
                            color: isDark ? meta.darkTextColor : meta.textColor,
                          }
                    }
                  >
                    <ActivityIcon type={item} className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Circular dark forest timer dial matching mockup */}
        <div className="my-8 flex flex-col items-center justify-center">
          <div
            className="relative flex items-center justify-center rounded-full shadow-xl"
            style={{
              width: size,
              height: size,
              background: 'radial-gradient(circle at 35% 28%, #16513e 0%, #0d3227 70%, #08211a 100%)',
            }}
          >
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="absolute inset-0 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#4ade80"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 180ms linear' }}
              />
            </svg>

            <div className="relative z-10 text-center">
              <p
                className="font-mono-tabular text-[40px] font-bold tracking-tight text-white leading-none"
                aria-live="off"
                role="timer"
              >
                {formatTimerDisplay(liveSeconds)}
              </p>
              <p className="mt-2.5 text-xs font-medium text-emerald-200/85">
                {timer.isRunning
                  ? `${timer.activityType} in progress`
                  : hasElapsed
                    ? `Paused · ${timer.activityType}`
                    : `Ready · ${timer.activityType}`}
              </p>
            </div>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!timer.isRunning ? (
            <button
              type="button"
              onClick={onStart}
              className="fp-focus inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--fp-accent)] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{hasElapsed ? 'Resume' : 'Start Timer'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="fp-focus inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-amber-600 px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 whitespace-nowrap"
            >
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            disabled={!hasElapsed && !timer.isRunning}
            className="fp-focus inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-6 py-3 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Save session banner */}
        {hasElapsed && (
          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-[var(--fp-accent-soft)] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-900">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--fp-accent)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--fp-ink)]">
                  Save this {timer.activityType.toLowerCase()} session ({roundedMinutes} min)
                </p>
                <p className="text-xs text-[var(--fp-ink-muted)]">
                  Quick-save straight to History or add notes and an energy check-in first.
                  {isRoundedUp && ' Sessions under 1 minute are rounded up to 1 min.'}
                  {isCapped && ' Capped at 480 min (8 hours) per single entry.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onUseInLogForm(roundedMinutes, timer.activityType)}
                className="fp-focus inline-flex items-center gap-1.5 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2 text-xs font-semibold text-[var(--fp-ink)] hover:bg-[var(--fp-surface-soft)] whitespace-nowrap"
              >
                <span>Open in Log Form</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSaveDirectly(roundedMinutes, timer.activityType)}
                className="fp-focus inline-flex items-center gap-1.5 rounded-full bg-[var(--fp-accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
              >
                <span>Save Now</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Gentle reminder */}
      <p className="text-center text-xs text-[var(--fp-ink-subtle)]">
        Take water breaks, listen to your body, and pause or stop whenever you need rest.
      </p>
    </div>
  );
};
