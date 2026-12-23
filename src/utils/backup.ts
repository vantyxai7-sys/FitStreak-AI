import type { ActivityEntry, AppSettings } from '../types';
import { triggerFileDownload } from './csv';
import { sanitizeActivity } from './storage';

export interface FitStreakBackup {
  app: 'FitStreak Pulse';
  version: 1;
  exportedAt: string;
  activities: ActivityEntry[];
  settings?: Partial<AppSettings>;
}

export function downloadJsonBackup(
  activities: ActivityEntry[],
  settings: AppSettings
): boolean {
  const payload: FitStreakBackup = {
    app: 'FitStreak Pulse',
    version: 1,
    exportedAt: new Date().toISOString(),
    activities,
    settings: {
      displayName: settings.displayName,
      weeklyGoalMinutes: settings.weeklyGoalMinutes,
      reminders: settings.reminders,
      theme: settings.theme,
    },
  };
  const stamp = new Date().toISOString().slice(0, 10);
  return triggerFileDownload(
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8;',
    `fitstreak-pulse-backup-${stamp}.json`
  );
}

export function parseJsonBackup(raw: string): {
  ok: boolean;
  activities: ActivityEntry[];
  settings?: Partial<AppSettings>;
  error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(raw);
    const items = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).activities)
        ? ((parsed as Record<string, unknown>).activities as unknown[])
        : null;

    if (!items) {
      return {
        ok: false,
        activities: [],
        error: 'This file does not contain a valid FitStreak Pulse backup list.',
      };
    }

    const valid = items
      .map(sanitizeActivity)
      .filter((entry): entry is ActivityEntry => entry !== null);

    if (items.length > 0 && valid.length === 0) {
      return {
        ok: false,
        activities: [],
        error: 'No valid activity entries were found in the selected backup file.',
      };
    }

    let settings: Partial<AppSettings> | undefined;
    if (
      parsed &&
      typeof parsed === 'object' &&
      (parsed as Record<string, unknown>).settings &&
      typeof (parsed as Record<string, unknown>).settings === 'object'
    ) {
      settings = (parsed as Record<string, unknown>).settings as Partial<AppSettings>;
    }

    return { ok: true, activities: valid, settings };
  } catch {
    return {
      ok: false,
      activities: [],
      error: 'Could not read that file. Please choose a valid .json backup exported from FitStreak Pulse.',
    };
  }
}
