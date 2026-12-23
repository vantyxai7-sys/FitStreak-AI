import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActivityDraft, ActivityEntry } from '../types';
import {
  clearAllActivities,
  generateId,
  loadActivities,
  saveActivities,
} from '../utils/storage';

function sortEntries(entries: ActivityEntry[]): ActivityEntry[] {
  return [...entries].sort((a, b) => {
    const cmp = b.date.localeCompare(a.date);
    return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
  });
}

export function useActivities(onRecovery?: () => void) {
  const recoveryRef = useRef(false);
  const [activities, setActivities] = useState<ActivityEntry[]>(() => {
    const { activities: loaded, recovered } = loadActivities();
    recoveryRef.current = recovered;
    return sortEntries(loaded);
  });

  useEffect(() => {
    if (recoveryRef.current && onRecovery) {
      recoveryRef.current = false;
      onRecovery();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback((next: ActivityEntry[]) => {
    const sorted = sortEntries(next);
    setActivities(sorted);
    return saveActivities(sorted);
  }, []);

  const addActivity = useCallback(
    (draft: Omit<ActivityDraft, 'id'>): { ok: boolean; entry?: ActivityEntry } => {
      const now = new Date().toISOString();
      const entry: ActivityEntry = {
        id: generateId(),
        type: draft.type,
        date: draft.date,
        duration: Math.max(1, Math.min(480, Math.round(draft.duration))),
        ...(draft.energy ? { energy: draft.energy } : {}),
        ...(draft.notes && draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
        createdAt: now,
        updatedAt: now,
      };
      const ok = persist([entry, ...activities]);
      return { ok, entry };
    },
    [activities, persist]
  );

  const updateActivity = useCallback(
    (id: string, draft: Omit<ActivityDraft, 'id'>): boolean => {
      const now = new Date().toISOString();
      const next = activities.map((item) => {
        if (item.id !== id) return item;
        return {
          id: item.id,
          type: draft.type,
          date: draft.date,
          duration: Math.max(1, Math.min(480, Math.round(draft.duration))),
          ...(draft.energy ? { energy: draft.energy } : {}),
          ...(draft.notes && draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
          createdAt: item.createdAt,
          updatedAt: now,
        };
      });
      return persist(next);
    },
    [activities, persist]
  );

  const deleteActivity = useCallback(
    (id: string): boolean => {
      const next = activities.filter((item) => item.id !== id);
      return persist(next);
    },
    [activities, persist]
  );

  const replaceActivities = useCallback(
    (entries: ActivityEntry[]): boolean => {
      return persist(entries);
    },
    [persist]
  );

  const clearAll = useCallback((): boolean => {
    setActivities([]);
    return clearAllActivities();
  }, []);

  return {
    activities,
    addActivity,
    updateActivity,
    deleteActivity,
    replaceActivities,
    clearAll,
  };
}
