import {
  ACTIVITY_TYPES,
  type ActivityEntry,
  type ActivityType,
  type AppSettings,
  type EnergyLevel,
  type TimerState,
} from '../types';
import { addDays, getTodayISO, isValidISODate } from './date';

export const STORAGE_KEYS = {
  ACTIVITIES: 'fitstreak_pulse_activities_v1',
  SETTINGS: 'fitstreak_pulse_settings_v1',
  TIMER: 'fitstreak_pulse_timer_v1',
  INITIALIZED: 'fitstreak_pulse_initialized_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  displayName: 'Champion',
  weeklyGoalMinutes: 210,
  reminders: {
    enabled: true,
    inactivityDays: 3,
    showGoalCelebrations: true,
    showRestReminders: true,
  },
  sidebarCollapsed: false,
};

export const DEFAULT_TIMER: TimerState = {
  isRunning: false,
  elapsedSeconds: 0,
  startedAt: null,
  activityType: 'Walking',
};

function isActivityType(value: unknown): value is ActivityType {
  return typeof value === 'string' && (ACTIVITY_TYPES as string[]).includes(value);
}

function isEnergyLevel(value: unknown): value is EnergyLevel {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

export function sanitizeActivity(raw: unknown): ActivityEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) return null;
  if (!isActivityType(obj.type)) return null;
  if (typeof obj.date !== 'string' || !isValidISODate(obj.date)) return null;
  if (
    typeof obj.duration !== 'number' ||
    !Number.isFinite(obj.duration) ||
    obj.duration < 1 ||
    obj.duration > 480
  ) {
    return null;
  }

  const nowIso = new Date().toISOString();
  const entry: ActivityEntry = {
    id: obj.id.trim(),
    type: obj.type,
    date: obj.date,
    duration: Math.round(obj.duration),
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : nowIso,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : nowIso,
  };

  if (isEnergyLevel(obj.energy)) {
    entry.energy = obj.energy;
  }
  if (typeof obj.notes === 'string' && obj.notes.trim().length > 0) {
    entry.notes = obj.notes.trim().slice(0, 400);
  }
  return entry;
}

export function createStarterActivities(): ActivityEntry[] {
  const today = getTodayISO();
  const now = new Date().toISOString();
  const seed: Array<{
    offset: number;
    type: ActivityType;
    duration: number;
    energy: EnergyLevel;
    notes: string;
  }> = [
    {
      offset: 0,
      type: 'Running',
      duration: 30,
      energy: 5,
      notes: 'Easy morning jog around campus loop',
    },
    {
      offset: -1,
      type: 'Cycling',
      duration: 35,
      energy: 4,
      notes: 'Rode to the library and back',
    },
    {
      offset: -2,
      type: 'Yoga',
      duration: 25,
      energy: 4,
      notes: 'Evening stretch after study session',
    },
    {
      offset: -3,
      type: 'Walking',
      duration: 40,
      energy: 4,
      notes: 'Lunch break walk with friends in the park',
    },
    {
      offset: -5,
      type: 'Sports',
      duration: 45,
      energy: 5,
      notes: 'Casual badminton match at the gym',
    },
    {
      offset: -6,
      type: 'Strength',
      duration: 25,
      energy: 3,
      notes: 'Light bodyweight routine at home',
    },
    {
      offset: -9,
      type: 'Walking',
      duration: 30,
      energy: 4,
      notes: 'Sunset walk to clear my head',
    },
    {
      offset: -11,
      type: 'Cycling',
      duration: 40,
      energy: 4,
      notes: 'Weekend riverside trail ride',
    },
    {
      offset: -15,
      type: 'Yoga',
      duration: 20,
      energy: 4,
      notes: 'Morning breathing and mobility flow',
    },
  ];

  return seed.map((item, idx) => ({
    id: `starter-${idx + 1}`,
    type: item.type,
    date: addDays(today, item.offset),
    duration: item.duration,
    energy: item.energy,
    notes: item.notes,
    createdAt: now,
    updatedAt: now,
  }));
}

export function loadActivities(): { activities: ActivityEntry[]; recovered: boolean } {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);

    if (!initialized && raw === null) {
      const starter = createStarterActivities();
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(starter));
      return { activities: starter, recovered: false };
    }

    if (raw === null) {
      return { activities: [], recovered: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify([]));
      return { activities: [], recovered: true };
    }

    const valid = parsed
      .map(sanitizeActivity)
      .filter((item): item is ActivityEntry => item !== null);

    const recovered = valid.length !== parsed.length;
    if (recovered) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(valid));
    }

    return { activities: valid, recovered };
  } catch {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify([]));
    } catch {
      // Ignore storage quota or private-mode errors
    }
    return { activities: [], recovered: true };
  }
}

export function saveActivities(activities: ActivityEntry[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      return {
        ...DEFAULT_SETTINGS,
        theme: prefersDark ? 'dark' : 'light',
      };
    }

    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const goal =
      typeof parsed.weeklyGoalMinutes === 'number' &&
      Number.isFinite(parsed.weeklyGoalMinutes) &&
      parsed.weeklyGoalMinutes >= 30 &&
      parsed.weeklyGoalMinutes <= 840
        ? Math.round(parsed.weeklyGoalMinutes)
        : DEFAULT_SETTINGS.weeklyGoalMinutes;

    const inactivity =
      parsed.reminders &&
      typeof parsed.reminders.inactivityDays === 'number' &&
      parsed.reminders.inactivityDays >= 1 &&
      parsed.reminders.inactivityDays <= 14
        ? Math.round(parsed.reminders.inactivityDays)
        : DEFAULT_SETTINGS.reminders.inactivityDays;

    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim().length > 0
          ? parsed.displayName.trim().slice(0, 32)
          : DEFAULT_SETTINGS.displayName,
      weeklyGoalMinutes: goal,
      reminders: {
        enabled:
          typeof parsed.reminders?.enabled === 'boolean'
            ? parsed.reminders.enabled
            : DEFAULT_SETTINGS.reminders.enabled,
        inactivityDays: inactivity,
        showGoalCelebrations:
          typeof parsed.reminders?.showGoalCelebrations === 'boolean'
            ? parsed.reminders.showGoalCelebrations
            : DEFAULT_SETTINGS.reminders.showGoalCelebrations,
        showRestReminders:
          typeof parsed.reminders?.showRestReminders === 'boolean'
            ? parsed.reminders.showRestReminders
            : DEFAULT_SETTINGS.reminders.showRestReminders,
      },
      sidebarCollapsed:
        typeof parsed.sidebarCollapsed === 'boolean'
          ? parsed.sidebarCollapsed
          : DEFAULT_SETTINGS.sidebarCollapsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function loadTimer(): TimerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TIMER);
    if (!raw) return { ...DEFAULT_TIMER };
    const parsed = JSON.parse(raw) as Partial<TimerState>;
    return {
      isRunning: Boolean(parsed.isRunning),
      elapsedSeconds:
        typeof parsed.elapsedSeconds === 'number' &&
        Number.isFinite(parsed.elapsedSeconds) &&
        parsed.elapsedSeconds >= 0
          ? parsed.elapsedSeconds
          : 0,
      startedAt:
        typeof parsed.startedAt === 'number' && Number.isFinite(parsed.startedAt)
          ? parsed.startedAt
          : null,
      activityType: isActivityType(parsed.activityType)
        ? parsed.activityType
        : DEFAULT_TIMER.activityType,
    };
  } catch {
    return { ...DEFAULT_TIMER };
  }
}

export function saveTimer(timer: TimerState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TIMER, JSON.stringify(timer));
  } catch {
    // Ignore storage write errors
  }
}

export function clearAllActivities(): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify([]));
    return true;
  } catch {
    return false;
  }
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
