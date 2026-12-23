import {
  ACTIVITY_META,
  ACTIVITY_TYPES,
  type ActivityEntry,
  type ActivityType,
  type MilestoneDefinition,
} from '../types';
import { addDays, diffDays, formatShortWeekday, getLastNDaysISO, getTodayISO } from './date';

export interface DailyPoint {
  date: string;
  label: string;
  minutes: number;
  sessions: number;
}

export interface CategoryPoint {
  type: ActivityType;
  minutes: number;
  sessions: number;
  color: string;
}

export interface WeeklyTrendPoint {
  weekLabel: string;
  rangeLabel: string;
  minutes: number;
  activeDays: number;
  sessions: number;
}

export interface DashboardMetrics {
  last7Minutes: number;
  prev7Minutes: number;
  changePct: number | null;
  last7Sessions: number;
  activeDaysLast7: number;
  avgEnergyLast7: number | null;
  currentStreak: number;
  longestStreak: number;
  goalMinutes: number;
  goalPercent: number;
  goalRemaining: number;
  totalMinutesAllTime: number;
  totalSessionsAllTime: number;
  dailySeries: DailyPoint[];
  categorySeries: CategoryPoint[];
  weeklyTrends: WeeklyTrendPoint[];
  lastActivityDate: string | null;
  daysSinceLastActivity: number | null;
}

export function computeStreaks(activities: ActivityEntry[], todayISO = getTodayISO()): {
  current: number;
  longest: number;
} {
  if (activities.length === 0) return { current: 0, longest: 0 };

  const uniqueDates = Array.from(new Set(activities.map((a) => a.date))).sort();
  let longest = 1;
  let running = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const gap = diffDays(uniqueDates[i - 1], uniqueDates[i]);
    if (gap === 1) {
      running += 1;
      if (running > longest) longest = running;
    } else if (gap > 1) {
      running = 1;
    }
  }

  // Current streak stays alive if the user logged today or yesterday
  const dateSet = new Set(uniqueDates);
  const start = dateSet.has(todayISO)
    ? todayISO
    : dateSet.has(addDays(todayISO, -1))
      ? addDays(todayISO, -1)
      : null;

  if (!start) {
    return { current: 0, longest };
  }

  let current = 0;
  let cursor = start;
  while (dateSet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}

export function computeDashboardMetrics(
  activities: ActivityEntry[],
  weeklyGoalMinutes: number,
  todayISO = getTodayISO()
): DashboardMetrics {
  const last7Dates = getLastNDaysISO(7, todayISO);
  const last7Set = new Set(last7Dates);
  const prev7Dates = getLastNDaysISO(7, addDays(todayISO, -7));
  const prev7Set = new Set(prev7Dates);

  const last7Entries = activities.filter((a) => last7Set.has(a.date));
  const prev7Entries = activities.filter((a) => prev7Set.has(a.date));

  const last7Minutes = last7Entries.reduce((sum, a) => sum + a.duration, 0);
  const prev7Minutes = prev7Entries.reduce((sum, a) => sum + a.duration, 0);

  let changePct: number | null = null;
  if (prev7Minutes > 0) {
    changePct = Math.round(((last7Minutes - prev7Minutes) / prev7Minutes) * 100);
  } else if (last7Minutes > 0) {
    changePct = 100;
  }

  const activeDaysLast7 = new Set(last7Entries.map((a) => a.date)).size;

  const energyValues = last7Entries
    .map((a) => a.energy)
    .filter((v): v is NonNullable<typeof v> => typeof v === 'number');
  const avgEnergyLast7 =
    energyValues.length > 0
      ? Math.round((energyValues.reduce((s, v) => s + v, 0) / energyValues.length) * 10) / 10
      : null;

  const safeGoal = Math.max(30, weeklyGoalMinutes);
  const goalPercent = Math.min(100, Math.round((last7Minutes / safeGoal) * 100));
  const goalRemaining = Math.max(0, safeGoal - last7Minutes);

  const pastOrToday = activities.filter((a) => a.date <= todayISO);
  const { current: currentStreak, longest: longestStreak } = computeStreaks(
    pastOrToday,
    todayISO
  );

  const totalMinutesAllTime = activities.reduce((sum, a) => sum + a.duration, 0);
  const totalSessionsAllTime = activities.length;

  const dailySeries: DailyPoint[] = last7Dates.map((date) => {
    const dayItems = last7Entries.filter((a) => a.date === date);
    return {
      date,
      label: formatShortWeekday(date),
      minutes: dayItems.reduce((s, a) => s + a.duration, 0),
      sessions: dayItems.length,
    };
  });

  const categoryMap = new Map<ActivityType, { minutes: number; sessions: number }>();
  for (const t of ACTIVITY_TYPES) {
    categoryMap.set(t, { minutes: 0, sessions: 0 });
  }
  for (const a of last7Entries) {
    const bucket = categoryMap.get(a.type) ?? { minutes: 0, sessions: 0 };
    bucket.minutes += a.duration;
    bucket.sessions += 1;
    categoryMap.set(a.type, bucket);
  }
  const categorySeries: CategoryPoint[] = ACTIVITY_TYPES.map((type) => ({
    type,
    minutes: categoryMap.get(type)?.minutes ?? 0,
    sessions: categoryMap.get(type)?.sessions ?? 0,
    color: ACTIVITY_META[type].color,
  }));

  // 4 rolling 7-day windows for historical trends
  const weeklyTrends: WeeklyTrendPoint[] = [3, 2, 1, 0].map((weeksAgo) => {
    const end = addDays(todayISO, -weeksAgo * 7);
    const start = addDays(end, -6);
    const windowDates = new Set(getLastNDaysISO(7, end));
    const items = activities.filter((a) => windowDates.has(a.date));
    const startShort = start.slice(5).replace('-', '/');
    const endShort = end.slice(5).replace('-', '/');
    return {
      weekLabel: weeksAgo === 0 ? 'This week' : weeksAgo === 1 ? 'Last week' : `${weeksAgo}w ago`,
      rangeLabel: `${startShort}–${endShort}`,
      minutes: items.reduce((s, a) => s + a.duration, 0),
      activeDays: new Set(items.map((a) => a.date)).size,
      sessions: items.length,
    };
  });

  const sortedDates = pastOrToday.map((a) => a.date).sort();
  const lastActivityDate = sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : null;
  const daysSinceLastActivity = lastActivityDate ? Math.max(0, diffDays(lastActivityDate, todayISO)) : null;

  return {
    last7Minutes,
    prev7Minutes,
    changePct,
    last7Sessions: last7Entries.length,
    activeDaysLast7,
    avgEnergyLast7,
    currentStreak,
    longestStreak,
    goalMinutes: safeGoal,
    goalPercent,
    goalRemaining,
    totalMinutesAllTime,
    totalSessionsAllTime,
    dailySeries,
    categorySeries,
    weeklyTrends,
    lastActivityDate,
    daysSinceLastActivity,
  };
}

export function computeMilestones(metrics: DashboardMetrics, activities: ActivityEntry[]): MilestoneDefinition[] {
  const uniqueTypesCount = new Set(activities.map((a) => a.type)).size;
  const totalSessions = metrics.totalSessionsAllTime;
  const totalMinutes = metrics.totalMinutesAllTime;
  const bestActiveDays = Math.max(
    metrics.activeDaysLast7,
    ...metrics.weeklyTrends.map((w) => w.activeDays),
    0
  );
  const completedWeeks = metrics.weeklyTrends.filter((w) => w.activeDays >= 3).length;

  return [
    {
      id: 'first-step',
      title: 'First Step',
      shortLabel: '1st log',
      description: 'Logged your very first physical activity session.',
      category: 'start',
      palette: 'emerald',
      targetValue: 1,
      currentValue: Math.min(totalSessions, 1),
      unlocked: totalSessions >= 1,
      unit: 'session',
    },
    {
      id: 'min-60',
      title: 'First Hour',
      shortLabel: '60 min',
      description: 'Reached 60 cumulative active minutes at your own pace.',
      category: 'minutes',
      palette: 'gold',
      targetValue: 60,
      currentValue: Math.min(totalMinutes, 60),
      unlocked: totalMinutes >= 60,
      unit: 'min',
    },
    {
      id: 'consistent-3',
      title: 'Steady Rhythm',
      shortLabel: '3 days',
      description: 'Stayed active across 3 days within a single week.',
      category: 'consistency',
      palette: 'sky',
      targetValue: 3,
      currentValue: Math.min(bestActiveDays, 3),
      unlocked: bestActiveDays >= 3,
      unit: 'days',
    },
    {
      id: 'min-300',
      title: 'Momentum Builder',
      shortLabel: '300 min',
      description: 'Logged 300 total minutes of balanced movement.',
      category: 'minutes',
      palette: 'teal',
      targetValue: 300,
      currentValue: Math.min(totalMinutes, 300),
      unlocked: totalMinutes >= 300,
      unit: 'min',
    },
    {
      id: 'variety-3',
      title: 'Movement Explorer',
      shortLabel: '3 types',
      description: 'Tried at least 3 different activity categories.',
      category: 'variety',
      palette: 'violet',
      targetValue: 3,
      currentValue: Math.min(uniqueTypesCount, 3),
      unlocked: uniqueTypesCount >= 3,
      unit: 'types',
    },
    {
      id: 'first-week',
      title: 'Balanced Week',
      shortLabel: 'Week 1',
      description: 'Completed a week with 3 or more active days and rest in between.',
      category: 'consistency',
      palette: 'amber',
      targetValue: 1,
      currentValue: Math.min(completedWeeks, 1),
      unlocked: completedWeeks >= 1,
      unit: 'week',
    },
    {
      id: 'min-1000',
      title: 'Habit Keeper',
      shortLabel: '1K min',
      description: 'Reached 1,000 lifetime minutes of healthy activity.',
      category: 'minutes',
      palette: 'gold',
      targetValue: 1000,
      currentValue: Math.min(totalMinutes, 1000),
      unlocked: totalMinutes >= 1000,
      unit: 'min',
    },
    {
      id: 'min-3000',
      title: 'Enduring Pulse',
      shortLabel: '3K min',
      description: 'Celebrated 3,000 total minutes of movement over time.',
      category: 'minutes',
      palette: 'violet',
      targetValue: 3000,
      currentValue: Math.min(totalMinutes, 3000),
      unlocked: totalMinutes >= 3000,
      unit: 'min',
    },
  ];
}
