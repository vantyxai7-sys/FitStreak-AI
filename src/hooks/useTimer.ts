import { useCallback, useEffect, useState } from 'react';
import type { ActivityType, TimerState } from '../types';
import { loadTimer, saveTimer } from '../utils/storage';

export function useTimer() {
  const [timer, setTimer] = useState<TimerState>(() => loadTimer());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    saveTimer(timer);
  }, [timer]);

  useEffect(() => {
    if (!timer.isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [timer.isRunning]);

  const liveSeconds =
    timer.isRunning && timer.startedAt !== null
      ? timer.elapsedSeconds + Math.max(0, (nowMs - timer.startedAt) / 1000)
      : timer.elapsedSeconds;

  const start = useCallback(() => {
    const ts = Date.now();
    setNowMs(ts);
    setTimer((prev) => {
      if (prev.isRunning) return prev;
      return {
        ...prev,
        isRunning: true,
        startedAt: ts,
      };
    });
  }, []);

  const pause = useCallback(() => {
    const ts = Date.now();
    setNowMs(ts);
    setTimer((prev) => {
      if (!prev.isRunning) return prev;
      const added = prev.startedAt !== null ? Math.max(0, (ts - prev.startedAt) / 1000) : 0;
      return {
        ...prev,
        isRunning: false,
        startedAt: null,
        elapsedSeconds: prev.elapsedSeconds + added,
      };
    });
  }, []);

  const reset = useCallback(() => {
    setNowMs(Date.now());
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      startedAt: null,
      elapsedSeconds: 0,
    }));
  }, []);

  const setActivityType = useCallback((activityType: ActivityType) => {
    setTimer((prev) => ({
      ...prev,
      activityType,
    }));
  }, []);

  return {
    timer,
    liveSeconds,
    start,
    pause,
    reset,
    setActivityType,
  };
}
