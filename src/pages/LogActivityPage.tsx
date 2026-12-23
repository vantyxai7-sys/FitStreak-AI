import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, RotateCcw } from 'lucide-react';
import {
  ACTIVITY_META,
  ACTIVITY_TYPES,
  type ActivityDraft,
  type ActivityEntry,
  type ActivityType,
  type EnergyLevel,
} from '../types';
import { getTodayISO } from '../utils/date';
import { validateActivityForm, type ValidationErrors } from '../utils/validation';
import { ActivityIcon } from '../components/ui/ActivityIcon';
import { EnergySelector } from '../components/ui/EnergySelector';

interface LogActivityPageProps {
  isDark: boolean;
  editingEntry: ActivityEntry | null;
  prefill: Partial<ActivityDraft> | null;
  formResetKey: number;
  onSave: (draft: Omit<ActivityDraft, 'id'>, editId?: string) => boolean;
  onCancelEdit: () => void;
  onDone: () => void;
}

const DURATION_PRESETS = [15, 20, 30, 45, 60];

export const LogActivityPage: React.FC<LogActivityPageProps> = ({
  isDark,
  editingEntry,
  prefill,
  formResetKey,
  onSave,
  onCancelEdit,
  onDone,
}) => {
  const [type, setType] = useState<ActivityType>('Walking');
  const [date, setDate] = useState<string>(getTodayISO());
  const [duration, setDuration] = useState<string>('30');
  const [energy, setEnergy] = useState<EnergyLevel | undefined>(undefined);
  const [notes, setNotes] = useState<string>('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<boolean>(false);

  useEffect(() => {
    if (editingEntry) {
      setType(editingEntry.type);
      setDate(editingEntry.date);
      setDuration(String(editingEntry.duration));
      setEnergy(editingEntry.energy);
      setNotes(editingEntry.notes ?? '');
      setErrors({});
      setTouched(false);
    } else if (prefill) {
      setType(prefill.type ?? 'Walking');
      setDate(prefill.date ?? getTodayISO());
      setDuration(String(prefill.duration ?? 30));
      setEnergy(prefill.energy);
      setNotes(prefill.notes ?? '');
      setErrors({});
      setTouched(false);
    } else {
      setType('Walking');
      setDate(getTodayISO());
      setDuration('30');
      setEnergy(undefined);
      setNotes('');
      setErrors({});
      setTouched(false);
    }
  }, [editingEntry, prefill, formResetKey]);

  const runValidation = (next: {
    type: ActivityType;
    date: string;
    duration: string;
    energy?: EnergyLevel;
    notes: string;
  }) => {
    const result = validateActivityForm(next);
    setErrors(result);
    return result;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const result = runValidation({ type, date, duration, energy, notes });
    if (Object.keys(result).length > 0) return;

    const ok = onSave(
      {
        type,
        date,
        duration: Number(duration.trim()),
        energy,
        notes: notes.trim(),
      },
      editingEntry?.id
    );

    if (ok) {
      if (!editingEntry) {
        setDuration('30');
        setEnergy(undefined);
        setNotes('');
        setDate(getTodayISO());
        setErrors({});
        setTouched(false);
      }
      onDone();
    }
  };

  const handleReset = () => {
    setType('Walking');
    setDate(getTodayISO());
    setDuration('30');
    setEnergy(undefined);
    setNotes('');
    setErrors({});
    setTouched(false);
    if (editingEntry) {
      onCancelEdit();
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          {editingEntry && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="fp-focus mb-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to history</span>
            </button>
          )}
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
            {editingEntry ? 'Edit Activity' : 'Log Activity'}
          </h1>
          <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
            {editingEntry
              ? 'Update any details for this saved session.'
              : 'Record a walk, stretch, workout, or active break. Everything stays saved on this device.'}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} noValidate className="fp-card p-5 sm:p-7 space-y-6">
        {/* Activity category grid */}
        <div>
          <label className="block text-sm font-semibold text-[var(--fp-ink)]">
            Activity type
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="Select activity type">
            {ACTIVITY_TYPES.map((item) => {
              const meta = ACTIVITY_META[item];
              const active = type === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setType(item);
                    if (touched) runValidation({ type: item, date, duration, energy, notes });
                  }}
                  className={`fp-focus flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[var(--fp-accent)] bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]'
                      : 'border-[var(--fp-border)] bg-[var(--fp-surface)] text-[var(--fp-ink)] hover:border-[var(--fp-border-strong)] hover:bg-[var(--fp-surface-soft)]'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: isDark ? meta.darkSoftBg : meta.softBg,
                      color: isDark ? meta.darkTextColor : meta.textColor,
                    }}
                  >
                    <ActivityIcon type={item} className="h-4 w-4" />
                  </span>
                  <span className="truncate">{item}</span>
                </button>
              );
            })}
          </div>
          {errors.type && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.type}
            </p>
          )}
        </div>

        {/* Date & Duration */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="activity-date"
              className="block text-sm font-semibold text-[var(--fp-ink)]"
            >
              Date
            </label>
            <input
              id="activity-date"
              type="date"
              max={getTodayISO()}
              value={date}
              onChange={(e) => {
                const next = e.target.value;
                setDate(next);
                if (touched) runValidation({ type, date: next, duration, energy, notes });
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'activity-date-error' : undefined}
              className="fp-input mt-2 tabular-nums"
            />
            {errors.date && (
              <p
                id="activity-date-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.date}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="activity-duration"
              className="block text-sm font-semibold text-[var(--fp-ink)]"
            >
              Duration (minutes)
            </label>
            <input
              id="activity-duration"
              type="number"
              inputMode="numeric"
              min={1}
              max={480}
              step={1}
              placeholder="e.g. 30"
              value={duration}
              onChange={(e) => {
                const next = e.target.value;
                setDuration(next);
                if (touched) runValidation({ type, date, duration: next, energy, notes });
              }}
              aria-invalid={Boolean(errors.duration)}
              aria-describedby={errors.duration ? 'activity-duration-error' : undefined}
              className="fp-input mt-2 font-mono-tabular"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const next = String(preset);
                    setDuration(next);
                    if (touched) runValidation({ type, date, duration: next, energy, notes });
                  }}
                  className={`fp-focus rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                    duration === String(preset)
                      ? 'bg-[var(--fp-accent)] text-white'
                      : 'bg-[var(--fp-surface-soft)] text-[var(--fp-ink-muted)] hover:bg-[var(--fp-surface-hover)] hover:text-[var(--fp-ink)]'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
            {errors.duration && (
              <p
                id="activity-duration-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.duration}
              </p>
            )}
          </div>
        </div>

        {/* Energy check-in */}
        <div>
          <span className="mb-2 block text-sm font-semibold text-[var(--fp-ink)]">
            Energy after activity
          </span>
          <EnergySelector value={energy} onChange={setEnergy} />
        </div>

        {/* Notes */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="activity-notes"
              className="block text-sm font-semibold text-[var(--fp-ink)]"
            >
              Notes <span className="font-normal text-[var(--fp-ink-subtle)]">(optional)</span>
            </label>
            <span className="text-xs text-[var(--fp-ink-subtle)] tabular-nums">
              {notes.length}/400
            </span>
          </div>
          <textarea
            id="activity-notes"
            rows={3}
            maxLength={400}
            value={notes}
            onChange={(e) => {
              const next = e.target.value;
              setNotes(next);
              if (touched) runValidation({ type, date, duration, energy, notes: next });
            }}
            placeholder="How did it feel? Where did you go?"
            aria-invalid={Boolean(errors.notes)}
            className="fp-input mt-2 resize-y"
          />
          {errors.notes && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.notes}
            </p>
          )}
        </div>

        {/* Submit / Reset */}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="fp-focus inline-flex items-center justify-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--fp-ink-muted)] transition-colors hover:bg-[var(--fp-surface-soft)] hover:text-[var(--fp-ink)] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{editingEntry ? 'Cancel Edit' : 'Reset Form'}</span>
          </button>

          <button
            type="submit"
            className="fp-focus inline-flex items-center justify-center gap-2 rounded-full bg-[var(--fp-accent)] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{editingEntry ? 'Save Changes' : 'Add Activity'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
