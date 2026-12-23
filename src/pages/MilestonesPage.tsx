import React from 'react';
import { PartyPopper, Sparkles } from 'lucide-react';
import type { MilestoneDefinition } from '../types';
import { BadgeEmblem } from '../components/ui/BadgeEmblem';

interface MilestonesPageProps {
  milestones: MilestoneDefinition[];
  totalMinutes: number;
  totalSessions: number;
}

export const MilestonesPage: React.FC<MilestonesPageProps> = ({
  milestones,
  totalMinutes,
  totalSessions,
}) => {
  const unlockedCount = milestones.filter((m) => m.unlocked).length;
  const nextMilestone = milestones.find((m) => !m.unlocked);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
            Milestones
          </h1>
          <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
            Gentle badges that celebrate consistency, variety, and small wins at your own pace.
          </p>
        </div>

        <div className="text-sm font-medium text-[var(--fp-ink-muted)] tabular-nums">
          <span className="font-bold text-[var(--fp-ink)]">
            {unlockedCount} / {milestones.length}
          </span>{' '}
          unlocked · {totalMinutes} min lifetime · {totalSessions}{' '}
          {totalSessions === 1 ? 'session' : 'sessions'}
        </div>
      </header>

      {/* Next milestone banner */}
      {nextMilestone ? (
        <div className="fp-card flex flex-col gap-4 bg-[var(--fp-accent-soft)]/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <BadgeEmblem milestone={nextMilestone} size="md" />
            <div>
              <p className="text-xs font-semibold text-[var(--fp-accent)]">Next milestone</p>
              <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
                {nextMilestone.title}
              </h2>
              <p className="text-sm text-[var(--fp-ink-muted)]">{nextMilestone.description}</p>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-mono-tabular text-lg font-bold text-[var(--fp-ink)]">
              {nextMilestone.currentValue} / {nextMilestone.targetValue} {nextMilestone.unit}
            </p>
            <p className="text-xs text-[var(--fp-ink-subtle)] tabular-nums">
              {Math.max(0, nextMilestone.targetValue - nextMilestone.currentValue)}{' '}
              {nextMilestone.unit} to go
            </p>
          </div>
        </div>
      ) : (
        <div className="fp-card flex items-center gap-4 bg-[var(--fp-accent-soft)]/70 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--fp-accent)] text-white">
            <PartyPopper className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--fp-ink)]">
              Every milestone unlocked
            </h2>
            <p className="text-sm text-[var(--fp-ink-muted)]">
              Wonderful consistency over time. Keep enjoying balanced movement and rest.
            </p>
          </div>
        </div>
      )}

      {/* Badge grid */}
      <section aria-label="Achievement badges" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {milestones.map((m) => {
          const pct = Math.min(100, Math.round((m.currentValue / Math.max(1, m.targetValue)) * 100));
          return (
            <article
              key={m.id}
              className={`fp-card flex flex-col items-center p-5 text-center ${
                m.unlocked ? 'border-emerald-200 dark:border-emerald-800/80' : ''
              }`}
            >
              <BadgeEmblem milestone={m} size="lg" />
              <h3 className="mt-4 font-display text-base font-bold text-[var(--fp-ink)]">
                {m.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
                {m.description}
              </p>

              <div className="mt-4 w-full space-y-1.5 pt-3 border-t border-[var(--fp-border)]">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span
                    className={
                      m.unlocked
                        ? 'font-semibold text-[var(--fp-accent)]'
                        : 'text-[var(--fp-ink-subtle)]'
                    }
                  >
                    {m.unlocked ? 'Unlocked' : 'In progress'}
                  </span>
                  <span className="font-mono-tabular text-[var(--fp-ink-muted)]">
                    {m.currentValue}/{m.targetValue}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--fp-surface-hover)]">
                  <div
                    className="h-full rounded-full transition-transform duration-500 origin-left"
                    style={{
                      width: '100%',
                      transform: `scaleX(${pct / 100})`,
                      backgroundColor: m.unlocked ? '#16a34a' : 'var(--fp-ink-subtle)',
                    }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <div className="flex items-center justify-center gap-2 text-xs text-[var(--fp-ink-subtle)]">
        <Sparkles className="h-3.5 w-3.5 text-[var(--fp-accent)]" aria-hidden="true" />
        <span>
          Milestones celebrate steady habits and variety — never competition or excessive exercise.
        </span>
      </div>
    </div>
  );
};
