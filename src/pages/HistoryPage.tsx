import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACTIVITY_META,
  ACTIVITY_TYPES,
  ENERGY_LABELS,
  type ActivityEntry,
  type ActivityType,
} from '../types';
import { formatDisplayDate, formatDurationCompact } from '../utils/date';
import { downloadActivitiesCsv } from '../utils/csv';
import { ActivityIcon } from '../components/ui/ActivityIcon';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';

interface HistoryPageProps {
  activities: ActivityEntry[];
  isDark: boolean;
  onEdit: (entry: ActivityEntry) => void;
  onDelete: (id: string) => void;
  onNavigateLog: () => void;
  onExportSuccess: (count: number) => void;
  onExportError: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  activities,
  isDark,
  onEdit,
  onDelete,
  onNavigateLog,
  onExportSuccess,
  onExportError,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ActivityType | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [pendingDelete, setPendingDelete] = useState<ActivityEntry | null>(null);

  const hasFilters =
    search.trim().length > 0 ||
    category !== 'All' ||
    dateFrom.length > 0 ||
    dateTo.length > 0;

  const isInvalidDateRange = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const filtered = useMemo(() => {
    if (isInvalidDateRange) return [];
    const q = search.trim().toLowerCase();
    return activities
      .filter((entry) => {
        if (category !== 'All' && entry.type !== category) return false;
        if (dateFrom && entry.date < dateFrom) return false;
        if (dateTo && entry.date > dateTo) return false;
        if (q) {
          const hay = `${entry.type} ${entry.notes ?? ''} ${entry.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a.date.localeCompare(b.date);
        const ordered = sortOrder === 'newest' ? -cmp : cmp;
        return ordered !== 0
          ? ordered
          : sortOrder === 'newest'
            ? b.createdAt.localeCompare(a.createdAt)
            : a.createdAt.localeCompare(b.createdAt);
      });
  }, [activities, search, category, dateFrom, dateTo, sortOrder, isInvalidDateRange]);

  const totalMinutes = useMemo(
    () => filtered.reduce((sum, item) => sum + item.duration, 0),
    [filtered]
  );
  const avgDuration = filtered.length > 0 ? Math.round(totalMinutes / filtered.length) : 0;

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setDateFrom('');
    setDateTo('');
  };

  const swapDates = () => {
    setDateFrom(dateTo);
    setDateTo(dateFrom);
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const ok = downloadActivitiesCsv(filtered);
    if (ok) {
      onExportSuccess(filtered.length);
    } else {
      onExportError();
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--fp-ink)] sm:text-3xl">
            Activity History
          </h1>
          <p className="mt-1 text-sm text-[var(--fp-ink-muted)]">
            Search, filter, update, or export your saved activity log anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="fp-focus inline-flex items-center gap-2 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--fp-ink)] transition-colors hover:bg-[var(--fp-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Export CSV{filtered.length > 0 ? ` (${filtered.length})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={onNavigateLog}
            className="fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Log Activity</span>
          </button>
        </div>
      </header>

      {/* Filter toolbar */}
      <section aria-label="Filter activities" className="fp-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor="history-search" className="block text-xs font-semibold text-[var(--fp-ink-subtle)]">
              Search
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fp-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                id="history-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search type or notes..."
                className="fp-input pl-9"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="history-category" className="block text-xs font-semibold text-[var(--fp-ink-subtle)]">
              Activity
            </label>
            <select
              id="history-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ActivityType | 'All')}
              className="fp-input mt-1.5"
            >
              <option value="All">All Activities</option>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="history-from" className="block text-xs font-semibold text-[var(--fp-ink-subtle)]">
              From
            </label>
            <input
              id="history-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="fp-input mt-1.5 tabular-nums"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="history-to" className="block text-xs font-semibold text-[var(--fp-ink-subtle)]">
              To
            </label>
            <input
              id="history-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="fp-input mt-1.5 tabular-nums"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
              className="fp-focus inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--fp-border)] bg-[var(--fp-surface-soft)] px-3 text-xs font-semibold text-[var(--fp-ink)] hover:bg-[var(--fp-surface-hover)] whitespace-nowrap"
              title="Toggle sort order"
            >
              <ArrowDownUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Clear filters"
                className="fp-focus inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[var(--fp-border)] bg-[var(--fp-surface)] text-[var(--fp-ink-muted)] hover:bg-[var(--fp-surface-soft)] hover:text-[var(--fp-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Summary stats row */}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--fp-border)] pt-3.5 text-sm text-[var(--fp-ink-muted)]">
          <span>
            Showing{' '}
            <strong className="font-semibold text-[var(--fp-ink)] tabular-nums">
              {filtered.length}
            </strong>{' '}
            {filtered.length === 1 ? 'session' : 'sessions'}
          </span>
          <span aria-hidden="true" className="text-[var(--fp-border-strong)]">
            ·
          </span>
          <span>
            Total time:{' '}
            <strong className="font-semibold text-[var(--fp-ink)] tabular-nums">
              {formatDurationCompact(totalMinutes)} ({totalMinutes} min)
            </strong>
          </span>
          {filtered.length > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--fp-border-strong)]">
                ·
              </span>
              <span>
                Average:{' '}
                <strong className="font-semibold text-[var(--fp-ink)] tabular-nums">
                  {avgDuration} min/session
                </strong>
              </span>
            </>
          )}
        </div>
      </section>

      {/* Results list / table */}
      {isInvalidDateRange ? (
        <EmptyState
          title="Start date is after end date"
          description="Your 'From' date is later than your 'To' date. Swap them to view activities in that range."
          actionLabel="Swap Dates"
          onAction={swapDates}
        />
      ) : activities.length === 0 ? (
        <EmptyState
          title="Your activity log is empty"
          description="Record your first walk, stretch, bike ride, or game to start tracking patterns over time."
          actionLabel="Log First Activity"
          onAction={onNavigateLog}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching sessions"
          description="Try widening your date range or clearing the search term to view saved activities."
          actionLabel="Clear Filters"
          onAction={clearFilters}
        />
      ) : (
        <section className="fp-card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--fp-border)] bg-[var(--fp-surface-soft)]/70 text-xs font-semibold text-[var(--fp-ink-subtle)]">
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Activity</th>
                  <th className="px-4 py-3.5 text-right">Duration</th>
                  <th className="px-4 py-3.5">Energy</th>
                  <th className="px-4 py-3.5">Notes</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--fp-border)] text-sm">
                {filtered.map((entry) => {
                  const meta = ACTIVITY_META[entry.type];
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-[var(--fp-surface-soft)]/60"
                    >
                      <td className="px-5 py-3.5 font-medium text-[var(--fp-ink)] whitespace-nowrap tabular-nums">
                        {formatDisplayDate(entry.date)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: isDark ? meta.darkSoftBg : meta.softBg,
                              color: isDark ? meta.darkTextColor : meta.textColor,
                            }}
                          >
                            <ActivityIcon type={entry.type} className="h-4 w-4" />
                          </span>
                          <span className="font-semibold text-[var(--fp-ink)]">{entry.type}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-tabular font-semibold text-[var(--fp-ink)] whitespace-nowrap">
                        {entry.duration} min
                      </td>
                      <td className="px-4 py-3.5 text-[var(--fp-ink-muted)] whitespace-nowrap tabular-nums">
                        {entry.energy ? `${entry.energy}/5 · ${ENERGY_LABELS[entry.energy]}` : '—'}
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-[var(--fp-ink-muted)]">
                        <p className="truncate">{entry.notes || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(entry)}
                            aria-label={`Edit ${entry.type} on ${formatDisplayDate(entry.date)}`}
                            className="fp-focus inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--fp-accent)] hover:bg-[var(--fp-accent-soft)]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(entry)}
                            aria-label={`Delete ${entry.type} on ${formatDisplayDate(entry.date)}`}
                            className="fp-focus inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card rows */}
          <ul className="divide-y divide-[var(--fp-border)] sm:hidden">
            {filtered.map((entry) => {
              const meta = ACTIVITY_META[entry.type];
              return (
                <li key={entry.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: isDark ? meta.darkSoftBg : meta.softBg,
                          color: isDark ? meta.darkTextColor : meta.textColor,
                        }}
                      >
                        <ActivityIcon type={entry.type} className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--fp-ink)]">{entry.type}</p>
                        <p className="text-xs text-[var(--fp-ink-subtle)] tabular-nums">
                          {formatDisplayDate(entry.date)}
                          {entry.energy ? ` · Energy ${entry.energy}/5` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-[var(--fp-ink)] shrink-0">
                      {entry.duration} min
                    </span>
                  </div>
                  {entry.notes && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
                      {entry.notes}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      className="fp-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--fp-accent-soft)] px-3 text-xs font-semibold text-[var(--fp-accent)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(entry)}
                      className="fp-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-red-50 px-3 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <ConfirmModal
        open={pendingDelete !== null}
        title="Delete this activity?"
        description={
          pendingDelete
            ? `This will permanently remove your ${pendingDelete.duration}-minute ${pendingDelete.type} entry from ${formatDisplayDate(pendingDelete.date)}.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDelete(pendingDelete.id);
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
};
