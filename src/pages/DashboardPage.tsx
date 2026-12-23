import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ChevronRight,
  Flame,
  Lightbulb,
  Plus,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { ActivityEntry, AppSettings, MilestoneDefinition, PageId, SmartInsight } from '../types';
import { ACTIVITY_META } from '../types';
import type { DashboardMetrics } from '../utils/calculations';
import { formatDisplayDate, formatDurationCompact, formatFullToday, getGreeting } from '../utils/date';
import { CategoryBarChart, WeeklyBarChart } from '../components/charts/ActivityCharts';
import { ProgressRing } from '../components/charts/ProgressRing';
import { ActivityIcon } from '../components/ui/ActivityIcon';
import { BadgeEmblem } from '../components/ui/BadgeEmblem';
import { EmptyState } from '../components/ui/EmptyState';

interface DashboardPageProps {
  activities: ActivityEntry[];
  metrics: DashboardMetrics;
  milestones: MilestoneDefinition[];
  insights: SmartInsight[];
  settings: AppSettings;
  onNavigate: (page: PageId) => void;
  onEditActivity: (entry: ActivityEntry) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  activities,
  metrics,
  milestones,
  insights,
  settings,
  onNavigate,
  onEditActivity,
}) => {
  const [chartTab, setChartTab] = useState<'days' | 'category'>('days');
  const isDark = settings.theme === 'dark';
  const recentEntries = activities.slice(0, 5);
  const previewMilestones = milestones.slice(0, 4);
  const primaryInsight = insights[0];

  const trendText =
    metrics.changePct === null
      ? metrics.last7Sessions > 0
        ? `${metrics.last7Sessions} ${metrics.last7Sessions === 1 ? 'session' : 'sessions'}`
        : 'Start whenever ready'
      : metrics.changePct > 0
        ? `+${metrics.changePct}% vs prior 7 days`
        : metrics.changePct < 0
          ? `${metrics.changePct}% vs prior 7 days`
          : 'Same as prior 7 days';

  return (
    <div className="space-y-6">
      {/* Header row */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--fp-ink-subtle)]">{formatFullToday()}</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
            {getGreeting()}, {settings.displayName}
          </h1>
          <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
            {metrics.last7Sessions > 0
              ? `You have logged ${metrics.last7Sessions} ${metrics.last7Sessions === 1 ? 'session' : 'sessions'} in the last 7 days — steady and balanced.`
              : 'Record any movement you enjoy to start building your weekly summary.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200">
            <Flame className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="tabular-nums whitespace-nowrap">
              {metrics.currentStreak} {metrics.currentStreak === 1 ? 'day' : 'days'} streak
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('log')}
            className="fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Log Activity</span>
          </button>
        </div>
      </header>

      {/* 4 KPI summary cards matching the mockup pastel palette */}
      <section aria-label="Weekly summary metrics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="kpi-mint rounded-2xl p-4 sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-emerald-700 shadow-xs dark:bg-emerald-950/80 dark:text-emerald-300">
            <Zap className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-900/75 dark:text-emerald-200/80">
            7-Day Total
          </p>
          <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-emerald-950 dark:text-emerald-50 tabular-nums sm:text-[28px]">
            {metrics.last7Minutes} <span className="text-base font-semibold">min</span>
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-800/80 dark:text-emerald-300/85">
            {trendText}
          </p>
        </div>

        <div className="kpi-sky rounded-2xl p-4 sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-sky-700 shadow-xs dark:bg-sky-950/80 dark:text-sky-300">
            <CalendarCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium text-sky-900/75 dark:text-sky-200/80">
            Active Days
          </p>
          <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-sky-950 dark:text-sky-50 tabular-nums sm:text-[28px]">
            {metrics.activeDaysLast7} <span className="text-base font-semibold">/ 7</span>
          </p>
          <p className="mt-1 text-xs font-medium text-sky-800/80 dark:text-sky-300/85">
            {metrics.activeDaysLast7 >= 4
              ? 'Great consistency'
              : metrics.activeDaysLast7 > 0
                ? 'Every day counts'
                : 'Ready when you are'}
          </p>
        </div>

        <div className="kpi-lavender rounded-2xl p-4 sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-indigo-700 shadow-xs dark:bg-indigo-950/80 dark:text-indigo-300">
            <Trophy className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium text-indigo-900/75 dark:text-indigo-200/80">
            To Weekly Goal
          </p>
          <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-indigo-950 dark:text-indigo-50 tabular-nums sm:text-[28px]">
            {metrics.goalRemaining === 0 ? 'Done' : `${metrics.goalRemaining}`}
            {metrics.goalRemaining > 0 && <span className="ml-1 text-base font-semibold">min</span>}
          </p>
          <p className="mt-1 text-xs font-medium text-indigo-800/80 dark:text-indigo-300/85">
            {metrics.goalRemaining === 0
              ? 'Target achieved'
              : `${metrics.last7Sessions} ${metrics.last7Sessions === 1 ? 'session' : 'sessions'} logged`}
          </p>
        </div>

        <div className="kpi-amber rounded-2xl p-4 sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-amber-700 shadow-xs dark:bg-amber-950/80 dark:text-amber-300">
            <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium text-amber-900/75 dark:text-amber-200/80">
            Avg Energy
          </p>
          <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-amber-950 dark:text-amber-50 tabular-nums sm:text-[28px]">
            {metrics.avgEnergyLast7 !== null ? (
              <>
                {metrics.avgEnergyLast7.toFixed(1)}
                <span className="text-base font-semibold"> / 5</span>
              </>
            ) : (
              '—'
            )}
          </p>
          <p className="mt-1 text-xs font-medium text-amber-800/80 dark:text-amber-300/85">
            {metrics.avgEnergyLast7 === null
              ? 'Optional check-in'
              : metrics.avgEnergyLast7 >= 4
                ? 'Feeling refreshed'
                : metrics.avgEnergyLast7 >= 3
                  ? 'Steady energy'
                  : 'Good time to rest'}
          </p>
        </div>
      </section>

      {/* Main charts + Goal ring row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="fp-card flex flex-col p-5 sm:p-6 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
                {chartTab === 'days' ? '7-Day Activity Minutes' : 'Minutes by Activity Type'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--fp-ink-subtle)]">
                {chartTab === 'days'
                  ? 'Daily movement across the past week'
                  : 'Breakdown of your last 7 days by category'}
              </p>
            </div>
            <div
              className="inline-flex items-center rounded-xl bg-[var(--fp-surface-soft)] p-1"
              role="tablist"
              aria-label="Activity chart view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={chartTab === 'days'}
                onClick={() => setChartTab('days')}
                className={`fp-focus rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartTab === 'days'
                    ? 'bg-[var(--fp-surface)] text-[var(--fp-ink)] shadow-xs'
                    : 'text-[var(--fp-ink-muted)] hover:text-[var(--fp-ink)]'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={chartTab === 'category'}
                onClick={() => setChartTab('category')}
                className={`fp-focus rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartTab === 'category'
                    ? 'bg-[var(--fp-surface)] text-[var(--fp-ink)] shadow-xs'
                    : 'text-[var(--fp-ink-muted)] hover:text-[var(--fp-ink)]'
                }`}
              >
                By Activity
              </button>
            </div>
          </div>

          <div className="mt-5 flex-1">
            {chartTab === 'days' ? (
              <WeeklyBarChart data={metrics.dailySeries} isDark={isDark} height={240} />
            ) : (
              <CategoryBarChart data={metrics.categorySeries} isDark={isDark} height={240} />
            )}
          </div>
        </div>

        {/* Weekly Goal Progress Ring card */}
        <div className="fp-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5 xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
                Progress to Weekly Goal
              </h2>
              <p className="mt-0.5 text-xs text-[var(--fp-ink-subtle)]">
                Flexible target · edit anytime
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="fp-focus rounded-lg px-2 py-1 text-xs font-semibold text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)] whitespace-nowrap"
            >
              Adjust
            </button>
          </div>

          <div className="my-5 flex flex-col items-center justify-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <ProgressRing
              percent={metrics.goalPercent}
              size={148}
              strokeWidth={14}
              centerLabel={`${metrics.goalPercent}%`}
              centerSublabel={metrics.goalPercent >= 100 ? 'Complete' : 'of goal'}
              progressColor={metrics.goalPercent >= 100 ? '#16a34a' : 'var(--fp-accent)'}
            />
            <div className="w-full max-w-[200px] space-y-2.5 text-center sm:text-left lg:text-center xl:text-left">
              <p className="font-display text-xl font-extrabold text-[var(--fp-ink)] tabular-nums">
                {metrics.last7Minutes} / {metrics.goalMinutes}{' '}
                <span className="text-sm font-medium text-[var(--fp-ink-muted)]">min</span>
              </p>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--fp-surface-hover)]">
                <div
                  className="h-full rounded-full bg-[var(--fp-accent)] transition-transform duration-500 origin-left"
                  style={{
                    width: '100%',
                    transform: `scaleX(${Math.min(1, metrics.goalPercent / 100)})`,
                  }}
                />
              </div>
              <p className="text-sm text-[var(--fp-ink-muted)]">
                {metrics.goalRemaining === 0
                  ? 'Goal met this week — rest and celebrate.'
                  : `${metrics.goalRemaining} min remaining this week.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('timer')}
            className="fp-focus flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--fp-accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-accent)] transition-colors hover:brightness-95 dark:hover:brightness-110 whitespace-nowrap"
          >
            <span>Start Workout Timer</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Bottom row: Recent activities + Milestones + Friendly insight */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Recent activities */}
        <div className="fp-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
              Recent Activity
            </h2>
            {activities.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="fp-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)] whitespace-nowrap"
              >
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {recentEntries.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No activities recorded yet"
                description="Log your first walk, stretch, bike ride, or workout to see your activity history here."
                actionLabel="Log First Activity"
                onAction={() => onNavigate('log')}
              />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--fp-border)]">
              {recentEntries.map((entry) => {
                const meta = ACTIVITY_META[entry.type];
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onEditActivity(entry)}
                      className="fp-focus flex w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-[var(--fp-surface-soft)]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: isDark ? meta.darkSoftBg : meta.softBg,
                            color: isDark ? meta.darkTextColor : meta.textColor,
                          }}
                        >
                          <ActivityIcon type={entry.type} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--fp-ink)]">
                            {entry.type}
                          </p>
                          <p className="truncate text-xs text-[var(--fp-ink-subtle)]">
                            {formatDisplayDate(entry.date)}
                            {entry.notes ? ` · ${entry.notes}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono-tabular text-sm font-bold text-[var(--fp-ink)]">
                          {formatDurationCompact(entry.duration)}
                        </p>
                        {entry.energy && (
                          <p className="text-[11px] font-medium text-[var(--fp-ink-subtle)] tabular-nums">
                            Energy {entry.energy}/5
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right stack: Milestones preview + Daily motivation / Smart insight */}
        <div className="space-y-5 lg:col-span-5">
          <div className="fp-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
                Milestone Badges
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('milestones')}
                className="fp-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)] whitespace-nowrap"
              >
                <span>See all</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {previewMilestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onNavigate('milestones')}
                  className="fp-focus flex flex-col items-center rounded-xl p-2 text-center transition-colors hover:bg-[var(--fp-surface-soft)]"
                >
                  <BadgeEmblem milestone={m} size="sm" />
                  <span className="mt-2 text-xs font-semibold text-[var(--fp-ink)] tabular-nums whitespace-nowrap">
                    {m.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {primaryInsight && (
            <div className="fp-card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">
                    {primaryInsight.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
                    {primaryInsight.message}
                  </p>
                  {insights.length > 1 && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--fp-ink-subtle)]">
                      {insights[1].message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
