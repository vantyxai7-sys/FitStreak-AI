import type { AppSettings, SmartInsight } from '../types';
import type { DashboardMetrics } from './calculations';

const DAILY_MOTIVATIONS = [
  'Small, consistent steps build lasting habits more reliably than intense one-off sessions.',
  'A 15-minute walk between study blocks refreshes both focus and energy.',
  'Rest days are part of a healthy routine — listen to how your body feels today.',
  'Any movement counts: stretching, walking to class, or tossing a ball with friends.',
  'Progress looks different every week. Celebrate showing up whenever you can.',
  'Stay hydrated, pace yourself, and choose activities you genuinely enjoy.',
  'Short movement breaks keep energy steady across long days of classes and study.',
];

export function getDailyMotivation(): string {
  const dayIndex = Math.floor(Date.now() / 86_400_000) % DAILY_MOTIVATIONS.length;
  return DAILY_MOTIVATIONS[dayIndex];
}

export function generateSmartInsights(
  metrics: DashboardMetrics,
  settings: AppSettings
): SmartInsight[] {
  const insights: SmartInsight[] = [];

  if (!settings.reminders.enabled) {
    insights.push({
      id: 'daily-motivation',
      kind: 'motivation',
      title: 'Daily encouragement',
      message: getDailyMotivation(),
    });
    return insights;
  }

  // Goal reached celebration
  if (settings.reminders.showGoalCelebrations && metrics.goalPercent >= 100) {
    insights.push({
      id: 'goal-reached',
      kind: 'celebration',
      title: 'Weekly goal reached',
      message: `You logged ${metrics.last7Minutes} active minutes across the last 7 days. Enjoy the momentum and take time to rest when you need it.`,
    });
  }

  // Gentle inactivity reminder
  if (
    metrics.daysSinceLastActivity !== null &&
    metrics.daysSinceLastActivity >= settings.reminders.inactivityDays
  ) {
    insights.push({
      id: 'inactivity-nudge',
      kind: 'gentle-nudge',
      title: 'Ready for a light move?',
      message: `It has been ${metrics.daysSinceLastActivity} days since your last logged session. Even a short walk or stretch is a great way to ease back in.`,
    });
  } else if (metrics.totalSessionsAllTime === 0) {
    insights.push({
      id: 'getting-started',
      kind: 'gentle-nudge',
      title: 'Start whenever you are ready',
      message: 'Log a brief walk, stretch, or workout to see your weekly chart and milestones come to life.',
    });
  }

  // Balanced rest suggestion (never encourage overdoing it)
  if (settings.reminders.showRestReminders && metrics.activeDaysLast7 === 7) {
    insights.push({
      id: 'rest-reminder',
      kind: 'rest',
      title: 'Remember to recharge',
      message: 'You have been active every day this week. Consider a gentle recovery day with light stretching and good sleep.',
    });
  } else if (
    settings.reminders.showRestReminders &&
    metrics.avgEnergyLast7 !== null &&
    metrics.avgEnergyLast7 < 2.6
  ) {
    insights.push({
      id: 'low-energy-rest',
      kind: 'rest',
      title: 'Pace yourself gently',
      message: 'Your recent energy check-ins have been on the lower side. Lighter movement, water, and extra rest can help you recharge.',
    });
  }

  // Weekly summary insight
  if (metrics.last7Sessions > 0) {
    const topCategory = [...metrics.categorySeries].sort((a, b) => b.minutes - a.minutes)[0];
    if (topCategory && topCategory.minutes > 0) {
      insights.push({
        id: 'weekly-summary',
        kind: 'summary',
        title: 'Weekly snapshot',
        message: `${metrics.last7Sessions} ${metrics.last7Sessions === 1 ? 'session' : 'sessions'} logged over ${metrics.activeDaysLast7} active ${metrics.activeDaysLast7 === 1 ? 'day' : 'days'}, with ${topCategory.type} leading at ${topCategory.minutes} min.`,
      });
    }
  }

  if (insights.length < 2) {
    insights.push({
      id: 'daily-motivation',
      kind: 'motivation',
      title: 'Daily encouragement',
      message: getDailyMotivation(),
    });
  }

  return insights.slice(0, 3);
}
