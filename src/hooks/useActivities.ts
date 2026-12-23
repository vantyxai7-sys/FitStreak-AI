import { useCallback, useEffect, useState } from 'react';
import type { ActivityDraft, ActivityEntry } from '../types';
import {
  clearAllActivities,
  generateId,
  loadActivities,
  saveActivities,
} from '../utils/storage';

export function useActivities(onRecovery?: () => void) {
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { activities: loaded, recovered } = loadActivities();
    setActivities(loaded);
    setReady(true);
    if (recovered && onRecovery) {
      onRecovery();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback((next: ActivityEntry[]) => {
    setActivities(next);
    return saveActivities(next);
  }, []);

  const addActivity = useCallback(
    (draft: Omit<ActivityDraft, 'id'>): { ok: boolean; entry?: ActivityEntry } => {
      const now = new Date().toISOString();
      const entry: ActivityEntry = {
        id: generateId(),
        type: draft.type,
        date: draft.date,
        duration: Math.round(draft.duration),
        ...(draft.energy ? { energy: draft.energy } : {}),
        ...(draft.notes && draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
        createdAt: now,
        updatedAt: now,
      };
      const next = [entry, ...activities].sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
      });
      const ok = persist(next);
      return { ok, entry };
    },
    [activities, persist]
  );

  const updateActivity = useCallback(
    (id: string, draft: Omit<ActivityDraft, 'id'>): boolean => {
      const now = new Date().toISOString();
      const next = activities
        .map((item) => {
          if (item.id !== id) return item;
          return {
            id: item.id,
            type: draft.type,
            date: draft.date,
            duration: Math.round(draft.duration),
            ...(draft.energy ? { energy: draft.energy } : {}),
            ...(draft.notes && draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
            createdAt: item.createdAt,
            updatedAt: now,
          };
        })
        .sort((a, b) => {
          const cmp = b.date.localeCompare(a.date);
          return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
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

  const clearAll = useCallback((): boolean => {
    setActivities([]);
    return clearAllActivities();
  }, []);

  return {
    activities,
    ready,
    addActivity,
    updateActivity,
    deleteActivity,
    clearAll,
  };
}
