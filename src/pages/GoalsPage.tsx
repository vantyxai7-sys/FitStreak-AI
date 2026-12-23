import React, { useEffect, useState } from 'react';
import { CalendarCheck, Check, Heart } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardMetrics } from '../utils/calculations';
import { validateGoalMinutes } from '../utils/validation';
import { ProgressRing } from '../components/charts/ProgressRing';

interface GoalsPageProps {
  metrics: DashboardMetrics;
  isDark: boolean;
  onSaveGoal: (minutes: number) => void;
}

const GOAL_PRESETS = [
  { label: 'Gentle start', minutes: 120 },
  { label: 'Balanced week', minutes: 180 },
  { label: 'Active routine', minutes: 240 },
  { label: 'Full rhythm', minutes: 300 },
];

export const GoalsPage: React.FC<GoalsPageProps> = ({ metrics, isDark, onSaveGoal }) => {
  const [goalInput, setGoalInput] = useState(String(metrics.goalMinutes));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setGoalInput(String(metrics.goalMinutes));
  }, [metrics.goalMinutes]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateGoalMinutes(goalInput);
    setError(validationError);
    if (validationError) return;
    onSaveGoal(Number(goalInput.trim()));
  };

  const axisColor = isDark ? '#97b2a6' : '#587266';
  const gridColor = isDark ? '#21372f' : '#e6efe9';
  const tooltipBg = isDark ? '#152720' : '#ffffff';
  const tooltipBorder = isDark ? '#2d4b40' : '#cfe0d4';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
          Goals &amp; Progress
        </h1>
        <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
          Choose a flexible weekly movement goal that fits your classes, energy, and rest days.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Progress ring summary */}
        <section className="fp-card flex flex-col justify-between p-6 lg:col-span-7">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <ProgressRing
              percent={metrics.goalPercent}
              size={172}
              strokeWidth={16}
              centerLabel={`${metrics.goalPercent}%`}
              centerSublabel={metrics.goalPercent >= 100 ? 'Goal met' : 'complete'}
              progressColor={metrics.goalPercent >= 100 ? '#16a34a' : 'var(--fp-accent)'}
            />

            <div className="flex-1 space-y-4 text-center sm:text-left">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--fp-ink)]">
                  {metrics.goalPercent >= 100
                    ? 'You met your weekly target'
                    : 'Steady progress this week'}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
                  {metrics.goalPercent >= 100
                    ? 'Celebrate showing up for yourself. Feel free to take a gentle rest day whenever you need it.'
                    : `Just ${metrics.goalRemaining} minutes left to reach your flexible ${metrics.goalMinutes}-minute weekly goal.`}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-[var(--fp-border)] pt-4">
                <div>
                  <p className="text-xs text-[var(--fp-ink-subtle)]">Completed</p>
                  <p className="mt-0.5 font-display text-lg font-bold text-[var(--fp-ink)] tabular-nums">
                    {metrics.last7Minutes} min
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--fp-ink-subtle)]">Remaining</p>
                  <p className="mt-0.5 font-display text-lg font-bold text-[var(--fp-ink)] tabular-nums">
                    {metrics.goalRemaining} min
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--fp-ink-subtle)]">Active days</p>
                  <p className="mt-0.5 font-display text-lg font-bold text-[var(--fp-ink)] tabular-nums">
                    {metrics.activeDaysLast7} / 7
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 7-day dot strip */}
          <div className="mt-6 border-t border-[var(--fp-border)] pt-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fp-ink-subtle)]">
              <CalendarCheck className="h-4 w-4 text-[var(--fp-accent)]" aria-hidden="true" />
              <span>Active days in the last 7 days</span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {metrics.dailySeries.map((day) => {
                const active = day.minutes > 0;
                return (
                  <div
                    key={day.date}
                    className={`flex flex-col items-center rounded-xl border px-1 py-2.5 text-center ${
                      active
                        ? 'border-emerald-200 bg-[var(--fp-accent-soft)] dark:border-emerald-800'
                        : 'border-[var(--fp-border)] bg-[var(--fp-surface-soft)]/60'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-[var(--fp-ink-subtle)]">
                      {day.label}
                    </span>
                    <span
                      className={`mt-1.5 font-mono-tabular text-xs font-bold ${
                        active ? 'text-[var(--fp-accent)]' : 'text-[var(--fp-ink-subtle)]'
                      }`}
                    >
                      {active ? `${day.minutes}m` : 'Rest'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Edit Weekly Goal form */}
        <section className="fp-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
              Edit Weekly Goal
            </h2>
            <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
              Adjust your target between 30 and 840 minutes per week. Rest days are encouraged.
            </p>

            <form onSubmit={handleSave} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="weekly-goal-input"
                  className="block text-sm font-semibold text-[var(--fp-ink)]"
                >
                  Weekly minutes target
                </label>
                <input
                  id="weekly-goal-input"
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={840}
                  step={10}
                  value={goalInput}
                  onChange={(e) => {
                    setGoalInput(e.target.value);
                    if (error) setError(validateGoalMinutes(e.target.value));
                  }}
                  aria-invalid={Boolean(error)}
                  className="fp-input mt-2 font-mono-tabular text-lg font-bold"
                />
                {error && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {GOAL_PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => {
                      setGoalInput(String(preset.minutes));
                      setError(null);
                    }}
                    className={`fp-focus rounded-xl border px-3 py-2 text-left transition-colors ${
                      goalInput === String(preset.minutes)
                        ? 'border-[var(--fp-accent)] bg-[var(--fp-accent-soft)]'
                        : 'border-[var(--fp-border)] bg-[var(--fp-surface-soft)] hover:border-[var(--fp-border-strong)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--fp-ink)]">{preset.label}</p>
                    <p className="font-mono-tabular text-xs text-[var(--fp-ink-subtle)]">
                      {preset.minutes} min/wk
                    </p>
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="fp-focus inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Save Weekly Goal</span>
              </button>
            </form>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[var(--fp-surface-soft)] p-3.5 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
            <Heart className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fp-accent)]" aria-hidden="true" />
            <span>
              FitStreak Pulse promotes comfortable, sustainable movement. Missing a day or lowering
              your goal during busy exam weeks is completely fine.
            </span>
          </div>
        </section>
      </div>

      {/* 4-week trend chart + history table */}
      <section className="fp-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
              4-Week Activity Trend
            </h2>
            <p className="mt-0.5 text-xs text-[var(--fp-ink-subtle)]">
              Rolling 7-day totals compared with your current {metrics.goalMinutes}-minute goal
            </p>
          </div>
        </div>

        <div className="mt-5 h-[240px] w-full" aria-label="Four-week activity trend chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.weeklyTrends} margin={{ top: 14, right: 16, left: -16, bottom: 2 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="weekLabel"
                axisLine={false}
                tickLine={false}
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fill: axisColor, fontSize: 12 }}
              />
              <ReferenceLine
                y={metrics.goalMinutes}
                stroke={isDark ? '#a3e635' : '#0f6e3e'}
                strokeDasharray="5 5"
                label={{
                  value: `Goal ${metrics.goalMinutes}m`,
                  position: 'insideTopRight',
                  fill: isDark ? '#bef264' : '#0f6e3e',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(22, 163, 74, 0.07)' }}
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px -8px rgba(0,0,0,0.2)',
                  color: isDark ? '#edf6f1' : '#112a21',
                  fontSize: '13px',
                }}
                formatter={(value: unknown) => [`${Number(value)} min`, 'Weekly total']}
              />
              <Bar dataKey="minutes" radius={[10, 10, 4, 4]} maxBarSize={64}>
                {metrics.weeklyTrends.map((entry, idx) => (
                  <Cell
                    key={entry.rangeLabel}
                    fill={
                      entry.minutes >= metrics.goalMinutes
                        ? '#16a34a'
                        : idx === metrics.weeklyTrends.length - 1
                          ? isDark
                            ? '#34d399'
                            : '#1f8a52'
                          : isDark
                            ? '#274d3d'
                            : '#b9dec8'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--fp-border)] pt-4 sm:grid-cols-4">
          {metrics.weeklyTrends.map((week) => (
            <div key={week.rangeLabel} className="rounded-xl bg-[var(--fp-surface-soft)]/80 p-3">
              <p className="text-xs font-semibold text-[var(--fp-ink)]">{week.weekLabel}</p>
              <p className="text-[11px] text-[var(--fp-ink-subtle)] tabular-nums">{week.rangeLabel}</p>
              <p className="mt-1.5 font-mono-tabular text-base font-bold text-[var(--fp-ink)]">
                {week.minutes} min
              </p>
              <p className="text-[11px] text-[var(--fp-ink-muted)] tabular-nums">
                {week.activeDays} active {week.activeDays === 1 ? 'day' : 'days'} · {week.sessions}{' '}
                {week.sessions === 1 ? 'log' : 'logs'}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
