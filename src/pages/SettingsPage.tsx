import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  Info,
  Laptop,
  Moon,
  Package,
  Share,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { ActivityEntry, AppSettings } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { downloadJsonBackup, parseJsonBackup } from '../utils/backup';
import { downloadActivitiesCsv } from '../utils/csv';
import { validateGoalMinutes } from '../utils/validation';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import {
  APK_DOWNLOAD_URL,
  APK_RELEASES_URL,
  PWAInstallButton,
} from '../components/ui/PWAInstallButton';

interface SettingsPageProps {
  settings: AppSettings;
  activities: ActivityEntry[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup: (entries: ActivityEntry[], settingsPatch?: Partial<AppSettings>) => void;
  onClearAllData: () => void;
  onExportSuccess: (label: string, count: number) => void;
  onNotifyError: (title: string, message: string) => void;
  onNotifySaved: (message: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  activities,
  onUpdateSettings,
  onRestoreBackup,
  onClearAllData,
  onExportSuccess,
  onNotifyError,
  onNotifySaved,
}) => {
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [goalInput, setGoalInput] = useState(String(settings.weeklyGoalMinutes));
  const [goalError, setGoalError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isInstalled, isInstallable, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const swSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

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

  const handleExportCsv = () => {
    if (activities.length === 0) return;
    const ok = downloadActivitiesCsv(activities);
    if (ok) {
      onExportSuccess('CSV exported', activities.length);
    } else {
      onNotifyError(
        'Export failed',
        'Your browser blocked the CSV download. Try allowing downloads or using a desktop browser.'
      );
    }
  };

  const handleExportJson = () => {
    const ok = downloadJsonBackup(activities, settings);
    if (ok) {
      onExportSuccess('JSON backup saved', activities.length);
    } else {
      onNotifyError(
        'Backup failed',
        'Your browser blocked the JSON download. Please try again.'
      );
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onNotifyError('File too large', 'Please pick a backup file smaller than 5 MB.');
      return;
    }
    try {
      const text = await file.text();
      const result = parseJsonBackup(text);
      if (!result.ok) {
        onNotifyError('Invalid backup file', result.error ?? 'Could not restore this backup.');
        return;
      }
      onRestoreBackup(result.activities, result.settings);
    } catch {
      onNotifyError('Could not read file', 'Please try selecting the backup JSON file again.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
          Personalize your look, weekly goal, gentle reminders, saved copies, and how to put FitStreak Pulse on your phone or computer.
        </p>
      </header>

      {/* Appearance */}
      <section className="fp-card p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">Appearance</h2>
        <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
          Switch between light sage and calm dark forest themes.
        </p>
        <div
          className="mt-4 inline-flex rounded-xl bg-[var(--fp-surface-soft)] p-1"
          role="radiogroup"
          aria-label="Theme selection"
        >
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

      {/* Easy Phone & Computer Install Guide */}
      <section
        id="install-guide"
        aria-labelledby="install-guide-heading"
        className="fp-card p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="install-guide-heading"
                className="font-display text-lg font-bold text-[var(--fp-ink)]"
              >
                Use on Your Phone or Computer
              </h2>
              <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
                No sign-up or setup needed. Add FitStreak Pulse to your screen and use it even without internet.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--fp-ink-muted)] shrink-0">
            <span className="inline-flex items-center gap-1.5">
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5 text-[var(--fp-accent)]" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              )}
              {isOnline ? 'Connected' : 'Offline'}
            </span>
            <span aria-hidden="true" className="text-[var(--fp-border-strong)]">
              ·
            </span>
            <span>
              {isInstalled
                ? 'Added to device'
                : swSupported
                  ? 'Works offline'
                  : 'Web version'}
            </span>
          </div>
        </div>

        {/* One-tap install & Android app button */}
        <div className="flex flex-wrap items-center gap-3">
          {isInstalled ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--fp-accent)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Already added on this device</span>
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add to This Device</span>
            </button>
          ) : (
            <PWAInstallButton variant="surface" />
          )}

          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] whitespace-nowrap"
          >
            <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download Android App</span>
          </a>

          <a
            href={APK_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="fp-focus inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)] whitespace-nowrap"
          >
            <span>All Versions</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* Simple step-by-step cards for everyone */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-[var(--fp-surface-soft)]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-[var(--fp-ink)]">
                Android Phone
              </h3>
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">1.</span> Open this website in Chrome or Edge.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">2.</span> Tap the three dots (<span className="font-semibold text-[var(--fp-ink)]">⋮</span>) at the top corner.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">3.</span> Tap{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Add to Home screen</span> — it opens like a regular app!
              </li>
            </ol>
          </div>

          <div className="rounded-xl bg-[var(--fp-surface-soft)]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Share className="h-4 w-4 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-[var(--fp-ink)]">
                iPhone or iPad
              </h3>
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">1.</span> Open this website in <span className="font-semibold text-[var(--fp-ink)]">Safari</span>.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">2.</span> Tap the{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Share</span> icon at the bottom.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">3.</span> Tap{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Add to Home Screen</span>, then tap <span className="font-semibold text-[var(--fp-ink)]">Add</span>.
              </li>
            </ol>
          </div>

          <div className="rounded-xl bg-[var(--fp-surface-soft)]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-[var(--fp-ink)]">
                Laptop or Computer
              </h3>
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">1.</span> Open this website in Chrome or Edge.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">2.</span> Click the small{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Install</span> icon in the address bar.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">3.</span> Click confirm to keep it in your apps menu.
              </li>
            </ol>
          </div>
        </div>

        {/* Plain-language Android download note */}
        <div className="rounded-xl border border-[var(--fp-border)] bg-[var(--fp-surface-soft)]/50 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[var(--fp-accent)] shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-[var(--fp-ink)]">
              How to Open the Android App File (APK)
            </h3>
          </div>
          <ol className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-[var(--fp-ink-muted)] sm:grid-cols-2">
            <li>
              <span className="font-semibold text-[var(--fp-ink)]">1.</span> Tap{' '}
              <span className="font-semibold text-[var(--fp-ink)]">Download Android App</span> above.
            </li>
            <li>
              <span className="font-semibold text-[var(--fp-ink)]">2.</span> Tap the downloaded file in your notifications or Downloads folder.
            </li>
            <li>
              <span className="font-semibold text-[var(--fp-ink)]">3.</span> If your phone asks permission, allow installs from your browser, then tap <span className="font-semibold text-[var(--fp-ink)]">Install</span>.
            </li>
            <li>
              <span className="font-semibold text-[var(--fp-ink)]">4.</span> Open FitStreak Pulse anytime — no internet required.
            </li>
          </ol>
        </div>

        <div className="flex items-start gap-2.5 border-t border-[var(--fp-border)] pt-4 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fp-accent)]" aria-hidden="true" />
          <p>
            After you open it once, FitStreak Pulse keeps working even when you are offline. Everything you log stays privately on this device.
          </p>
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
          <h2 className="font-display text-base font-bold text-[var(--fp-ink)]">
            Data Backup &amp; Export
          </h2>
          <p className="mt-0.5 text-sm text-[var(--fp-ink-muted)]">
            {activities.length} {activities.length === 1 ? 'activity' : 'activities'} currently saved
            in your browser storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={activities.length === 0}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Spreadsheet</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] whitespace-nowrap"
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>Save Backup Copy</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Restore a saved backup file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] whitespace-nowrap"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Restore Saved Copy</span>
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
            Your activities stay saved privately on this device only. No sign-up is needed, nothing is uploaded anywhere, and your entries will not automatically appear on other devices.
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
        description="This will permanently delete every activity entry stored in this browser. Export a CSV or JSON backup first if you want to keep a copy."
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
