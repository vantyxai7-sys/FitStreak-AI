import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Download,
  Info,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import type { ActivityEntry, AppSettings } from '../types';
import { downloadActivitiesCsv } from '../utils/csv';
import { validateGoalMinutes } from '../utils/validation';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

interface SettingsPageProps {
  settings: AppSettings;
  activities: ActivityEntry[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearAllData: () => void;
  onExportSuccess: (count: number) => void;
  onNotifySaved: (message: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  activities,
  onUpdateSettings,
  onClearAllData,
  onExportSuccess,
  onNotifySaved,
}) => {
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [goalInput, setGoalInput] = useState(String(settings.weeklyGoalMinutes));
  const [goalError, setGoalError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    setNameInput(settings.displayName);
    setGoalInput(String(settings.weeklyGoalMinutes));
  }, [settings.displayName, settings.weeklyGoalMinutes]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateGoalMinutes(goalInput);
    setGoalError(err);
    if (err) return;
    const cleanName = nameInput.trim().slice(0, 32) || 'Champion';
    onUpdateSettings({
      displayName: cleanName,
      weeklyGoalMinutes: Number(goalInput.trim()),
    });
    onNotifySaved('Preferences saved locally.');
  };

  const handleExport = () => {
    if (activities.length === 0) return;
    downloadActivitiesCsv(activities);
    onExportSuccess(activities.length);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
          Customize your theme, weekly goal, gentle reminders, and locally stored data.
        </p>
      </header>

      {/* Appearance */}
      <section className="fp-card p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">Appearance</h2>
        <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
          Switch between light sage and calm dark forest themes.
        </p>
        <div className="mt-4 inline-flex rounded-xl bg-[var(--fp-surface-soft)] p-1" role="radiogroup" aria-label="Theme selection">
          <button
            type="button"
            role="radio"
            aria-checked={settings.theme === 'light'}
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`fp-focus inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              settings.theme === 'light'
                ? 'bg-[var(--fp-surface)] text-[var(--fp-ink)] shadow-xs'
                : 'text-[var(--fp-ink-muted)] hover:text-[var(--fp-ink)]'
            }`}
          >
            <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={settings.theme === 'dark'}
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`fp-focus inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              settings.theme === 'dark'
                ? 'bg-[var(--fp-surface)] text-[var(--fp-ink)] shadow-xs'
                : 'text-[var(--fp-ink-muted)] hover:text-[var(--fp-ink)]'
            }`}
          >
            <Moon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>
      </section>

      {/* Profile & Goal */}
      <section className="fp-card p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">
          Personal Greeting &amp; Weekly Goal
        </h2>
        <form onSubmit={handleSaveProfile} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-name" className="block text-sm font-semibold text-[var(--fp-ink)]">
                Display name
              </label>
              <input
                id="settings-name"
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Alex or Champion"
                className="fp-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="settings-goal" className="block text-sm font-semibold text-[var(--fp-ink)]">
                Weekly goal (minutes)
              </label>
              <input
                id="settings-goal"
                type="number"
                inputMode="numeric"
                min={30}
                max={840}
                value={goalInput}
                onChange={(e) => {
                  setGoalInput(e.target.value);
                  if (goalError) setGoalError(validateGoalMinutes(e.target.value));
                }}
                aria-invalid={Boolean(goalError)}
                className="fp-input mt-1.5 font-mono-tabular"
              />
              {goalError && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {goalError}
                </p>
              )}
            </div>
          </div>
          <button
            type="submit"
            className="fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)]"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Save Preferences</span>
          </button>
        </form>
      </section>

      {/* Reminders & Insights */}
      <section className="fp-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Bell className="mt-0.5 h-5 w-5 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">
              Smart Reminders &amp; Insights
            </h2>
            <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
              In-app supportive tips only — no medical advice and no spam.
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-[var(--fp-border)]">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[var(--fp-ink)]">Enable smart tips</p>
              <p className="text-xs text-[var(--fp-ink-subtle)]">
                Show gentle inactivity nudges and weekly summaries on the dashboard.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.reminders.enabled}
              onChange={(e) =>
                onUpdateSettings({
                  reminders: { ...settings.reminders, enabled: e.target.checked },
                })
              }
              className="h-5 w-5 accent-[#147a46] rounded cursor-pointer"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[var(--fp-ink)]">Goal celebrations</p>
              <p className="text-xs text-[var(--fp-ink-subtle)]">
                Show an encouraging message when you complete your weekly target.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={!settings.reminders.enabled}
              checked={settings.reminders.showGoalCelebrations}
              onChange={(e) =>
                onUpdateSettings({
                  reminders: {
                    ...settings.reminders,
                    showGoalCelebrations: e.target.checked,
                  },
                })
              }
              className="h-5 w-5 accent-[#147a46] rounded cursor-pointer disabled:opacity-40"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[var(--fp-ink)]">Rest &amp; recovery reminders</p>
              <p className="text-xs text-[var(--fp-ink-subtle)]">
                Gentle nudges to recharge after consecutive active days or low-energy logs.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={!settings.reminders.enabled}
              checked={settings.reminders.showRestReminders}
              onChange={(e) =>
                onUpdateSettings({
                  reminders: {
                    ...settings.reminders,
                    showRestReminders: e.target.checked,
                  },
                })
              }
              className="h-5 w-5 accent-[#147a46] rounded cursor-pointer disabled:opacity-40"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div>
              <label
                htmlFor="inactivity-days"
                className="text-sm font-semibold text-[var(--fp-ink)]"
              >
                Check-in window
              </label>
              <p className="text-xs text-[var(--fp-ink-subtle)]">
                Show a light nudge if no activity is logged for this many days.
              </p>
            </div>
            <select
              id="inactivity-days"
              disabled={!settings.reminders.enabled}
              value={settings.reminders.inactivityDays}
              onChange={(e) =>
                onUpdateSettings({
                  reminders: {
                    ...settings.reminders,
                    inactivityDays: Number(e.target.value),
                  },
                })
              }
              className="fp-input w-auto min-w-[120px] disabled:opacity-40"
            >
              <option value={2}>2 days</option>
              <option value={3}>3 days</option>
              <option value={5}>5 days</option>
              <option value={7}>7 days</option>
            </select>
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="fp-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">Data Management</h2>
          <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
            {activities.length} {activities.length === 1 ? 'activity' : 'activities'} currently saved
            in your browser storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            disabled={activities.length === 0}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV Backup</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            disabled={activities.length === 0}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear All Activity Data</span>
          </button>

          <PWAInstallButton variant="surface" />
        </div>
      </section>

      {/* Privacy & App Info */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="fp-card p-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">Privacy First</h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
            Your activity logs are stored locally inside this browser only using{' '}
            <code className="font-mono-tabular text-xs">localStorage</code>. No account is required,
            nothing is sent to external servers, and data does not automatically sync between
            devices.
          </p>
        </div>

        <div className="fp-card p-5">
          <div className="flex items-center gap-2.5">
            <Info className="h-5 w-5 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">
              About FitStreak Pulse
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
            Version 1.0.0 · Move • Track • Achieve. Designed as a student-friendly companion for
            balanced movement, rest, and everyday consistency — with no weight targets, calorie
            tracking, or medical advice.
          </p>
        </div>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all saved activities?"
        description="This will permanently delete every activity entry stored in this browser. Export a CSV backup first if you want to keep a copy."
        confirmLabel="Clear All Data"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearAllData();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
};
