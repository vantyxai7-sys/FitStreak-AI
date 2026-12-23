import { ACTIVITY_TYPES, type ActivityType, type EnergyLevel } from '../types';
import { getTodayISO, isValidISODate } from './date';

export interface ActivityFormValues {
  type: ActivityType;
  date: string;
  duration: string;
  energy?: EnergyLevel;
  notes: string;
}

export interface ValidationErrors {
  type?: string;
  date?: string;
  duration?: string;
  notes?: string;
}

export function validateActivityForm(values: ActivityFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!(ACTIVITY_TYPES as string[]).includes(values.type)) {
    errors.type = 'Please choose an activity type.';
  }

  if (!values.date || !isValidISODate(values.date)) {
    errors.date = 'Please pick a valid date.';
  } else {
    const today = getTodayISO();
    if (values.date > today) {
      errors.date = 'Future dates cannot be logged yet. Choose today or an earlier date.';
    } else if (values.date < '2020-01-01') {
      errors.date = 'Please choose a date after January 1, 2020.';
    }
  }

  const trimmedDuration = values.duration.trim();
  const parsed = Number(trimmedDuration);
  if (!trimmedDuration || !Number.isFinite(parsed)) {
    errors.duration = 'Enter the duration in minutes.';
  } else if (!Number.isInteger(parsed)) {
    errors.duration = 'Duration should be a whole number of minutes.';
  } else if (parsed < 1) {
    errors.duration = 'Duration must be at least 1 minute.';
  } else if (parsed > 480) {
    errors.duration = 'Single sessions are capped at 480 minutes (8 hours). Remember to rest!';
  }

  if (values.notes.length > 400) {
    errors.notes = 'Notes must be 400 characters or fewer.';
  }

  return errors;
}

export function validateGoalMinutes(raw: string): string | null {
  const num = Number(raw.trim());
  if (!raw.trim() || !Number.isFinite(num) || !Number.isInteger(num)) {
    return 'Please enter a whole number of minutes.';
  }
  if (num < 30) {
    return 'Set a gentle starting goal of at least 30 minutes per week.';
  }
  if (num > 840) {
    return 'Weekly goals are capped at 840 minutes (2 hours/day) to support healthy recovery.';
  }
  return null;
}
