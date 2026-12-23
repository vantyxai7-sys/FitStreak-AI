export type ActivityType =
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Yoga'
  | 'Strength'
  | 'Sports'
  | 'Other';

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  date: string; // YYYY-MM-DD in local time
  duration: number; // minutes (integer, 1..480)
  energy?: EnergyLevel;
  notes?: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface ReminderSettings {
  enabled: boolean;
  inactivityDays: number; // default 3
  showGoalCelebrations: boolean;
  showRestReminders: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  displayName: string;
  weeklyGoalMinutes: number; // e.g., 150 - 600, flexible
  reminders: ReminderSettings;
  sidebarCollapsed: boolean;
}

export interface TimerState {
  isRunning: boolean;
  elapsedSeconds: number;
  startedAt: number | null; // epoch ms when current running interval began
  activityType: ActivityType;
}

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export type PageId =
  | 'dashboard'
  | 'log'
  | 'history'
  | 'timer'
  | 'goals'
  | 'milestones'
  | 'settings';

export interface ActivityDraft {
  id?: string;
  type: ActivityType;
  date: string;
  duration: number;
  energy?: EnergyLevel;
  notes?: string;
}

export interface MilestoneDefinition {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  category: 'start' | 'consistency' | 'minutes' | 'variety';
  palette: 'gold' | 'emerald' | 'sky' | 'violet' | 'amber' | 'teal';
  targetValue: number;
  currentValue: number;
  unlocked: boolean;
  unit: string;
}

export interface SmartInsight {
  id: string;
  kind: 'celebration' | 'gentle-nudge' | 'rest' | 'summary' | 'motivation';
  title: string;
  message: string;
}

export const ACTIVITY_TYPES: ActivityType[] = [
  'Walking',
  'Running',
  'Cycling',
  'Yoga',
  'Strength',
  'Sports',
  'Other',
];

export const ACTIVITY_META: Record<
  ActivityType,
  { color: string; softBg: string; darkSoftBg: string; textColor: string; darkTextColor: string }
> = {
  Walking: {
    color: '#16A34A',
    softBg: '#E6F6EC',
    darkSoftBg: '#123322',
    textColor: '#116B34',
    darkTextColor: '#6EE7B7',
  },
  Running: {
    color: '#F59E0B',
    softBg: '#FEF4DF',
    darkSoftBg: '#36270F',
    textColor: '#9A5B06',
    darkTextColor: '#FCD34D',
  },
  Cycling: {
    color: '#2563EB',
    softBg: '#E6F0FE',
    darkSoftBg: '#122544',
    textColor: '#1D4ED8',
    darkTextColor: '#93C5FD',
  },
  Yoga: {
    color: '#10B981',
    softBg: '#E2F7F0',
    darkSoftBg: '#103129',
    textColor: '#047857',
    darkTextColor: '#6EE7B7',
  },
  Strength: {
    color: '#8B5CF6',
    softBg: '#F0EBFE',
    darkSoftBg: '#251C42',
    textColor: '#6D28D9',
    darkTextColor: '#C4B5FD',
  },
  Sports: {
    color: '#F97316',
    softBg: '#FFF0E5',
    darkSoftBg: '#382012',
    textColor: '#C2410C',
    darkTextColor: '#FDBA74',
  },
  Other: {
    color: '#64748B',
    softBg: '#EEF2F6',
    darkSoftBg: '#1E293B',
    textColor: '#334155',
    darkTextColor: '#CBD5E1',
  },
};

export const ENERGY_LABELS: Record<EnergyLevel, string> = {
  1: 'Tired',
  2: 'Low',
  3: 'Steady',
  4: 'Good',
  5: 'Energized',
};
