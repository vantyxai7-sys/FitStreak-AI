import React, { useMemo, useState } from 'react';
import type { ActivityDraft, ActivityEntry, ActivityType, AppSettings, PageId } from './types';
import { useActivities } from './hooks/useActivities';
import { useSettings } from './hooks/useSettings';
import { useTimer } from './hooks/useTimer';
import { useToast } from './hooks/useToast';
import { computeDashboardMetrics, computeMilestones } from './utils/calculations';
import { getTodayISO } from './utils/date';
import { generateSmartInsights } from './utils/insights';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { MobileHeader } from './components/layout/MobileHeader';
import { Sidebar } from './components/layout/Sidebar';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { GoalsPage } from './pages/GoalsPage';
import { HistoryPage } from './pages/HistoryPage';
import { LogActivityPage } from './pages/LogActivityPage';
import { MilestonesPage } from './pages/MilestonesPage';
import { SettingsPage } from './pages/SettingsPage';
import { TimerPage } from './pages/TimerPage';

function getInitialPageFromQuery(): PageId {
  try {
    const param = new URLSearchParams(window.location.search).get('page');
    const valid: PageId[] = [
      'dashboard',
      'log',
      'history',
      'timer',
      'goals',
      'milestones',
      'settings',
    ];
    if (param && (valid as string[]).includes(param)) {
      return param as PageId;
    }
  } catch {
    // Ignore URL parsing issues
  }
  return 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPageFromQuery);
  const [returnPage, setReturnPage] = useState<PageId>('history');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ActivityEntry | null>(null);
  const [logPrefill, setLogPrefill] = useState<Partial<ActivityDraft> | null>(null);
  const [prefillFromTimer, setPrefillFromTimer] = useState(false);
  const [formResetKey, setFormResetKey] = useState(0);

  const { toasts, push, dismiss } = useToast();
  const { settings, updateSettings, toggleTheme, toggleSidebar } = useSettings();
  const {
    activities,
    addActivity,
    updateActivity,
    deleteActivity,
    replaceActivities,
    clearAll,
  } = useActivities(() => {
    push({
      kind: 'info',
      title: 'Storage recovered',
      description: 'Some unreadable saved entries were safely skipped.',
    });
  });
  const { timer, liveSeconds, start, pause, reset, setActivityType } = useTimer();

  const metrics = useMemo(
    () => computeDashboardMetrics(activities, settings.weeklyGoalMinutes),
    [activities, settings.weeklyGoalMinutes]
  );

  const milestones = useMemo(
    () => computeMilestones(metrics, activities),
    [metrics, activities]
  );

  const insights = useMemo(
    () => generateSmartInsights(metrics, settings),
    [metrics, settings]
  );

  const isDark = settings.theme === 'dark';

  const navigateTo = (page: PageId) => {
    if (page === 'log') {
      // Always start a fresh entry when user explicitly selects Log Activity from navigation
      setEditingEntry(null);
      setLogPrefill(null);
      setPrefillFromTimer(false);
      setFormResetKey((k) => k + 1);
    } else {
      setEditingEntry(null);
      setLogPrefill(null);
      setPrefillFromTimer(false);
    }
    setActivePage(page);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveActivity = (draft: Omit<ActivityDraft, 'id'>, editId?: string): boolean => {
    if (editId) {
      const ok = updateActivity(editId, draft);
      if (ok) {
        push({
          kind: 'success',
          title: 'Activity updated',
          description: `${draft.type} · ${draft.duration} min saved.`,
        });
        setEditingEntry(null);
      } else {
        push({
          kind: 'error',
          title: 'Could not update activity',
          description: 'Please check your browser storage space and try again.',
        });
      }
      return ok;
    }

    const { ok } = addActivity(draft);
    if (ok) {
      push({
        kind: 'success',
        title: 'Activity logged',
        description: `Added ${draft.duration} min of ${draft.type}. Nice work!`,
      });
      setLogPrefill(null);
      if (prefillFromTimer) {
        reset();
        setPrefillFromTimer(false);
      }
    } else {
      push({
        kind: 'error',
        title: 'Could not save activity',
        description: 'Please check your browser storage space and try again.',
      });
    }
    return ok;
  };

  const handleEditEntry = (entry: ActivityEntry, origin: PageId) => {
    setEditingEntry(entry);
    setReturnPage(origin);
    setLogPrefill(null);
    setPrefillFromTimer(false);
    setActivePage('log');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteEntry = (id: string) => {
    const ok = deleteActivity(id);
    if (ok) {
      push({ kind: 'success', title: 'Activity deleted' });
    } else {
      push({ kind: 'error', title: 'Could not delete activity' });
    }
  };

  const handleTimerSaveDirect = (minutes: number, type: ActivityType) => {
    const safeMinutes = Math.min(480, Math.max(1, Math.round(minutes)));
    const { ok } = addActivity({
      type,
      date: getTodayISO(),
      duration: safeMinutes,
      notes: 'Timed with FitStreak Pulse Workout Timer',
    });
    if (ok) {
      reset();
      push({
        kind: 'success',
        title: 'Workout saved',
        description: `${safeMinutes} min of ${type} added to your history.`,
      });
      setActivePage('history');
    } else {
      push({
        kind: 'error',
        title: 'Could not save workout',
        description: 'Please try again.',
      });
    }
  };

  const handleTimerUseInLog = (minutes: number, type: ActivityType) => {
    const safeMinutes = Math.min(480, Math.max(1, Math.round(minutes)));
    pause();
    setEditingEntry(null);
    setPrefillFromTimer(true);
    setLogPrefill({
      type,
      date: getTodayISO(),
      duration: safeMinutes,
      notes: 'Timed workout session',
    });
    setActivePage('log');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGoal = (minutes: number) => {
    updateSettings({ weeklyGoalMinutes: minutes });
    push({
      kind: 'success',
      title: 'Weekly goal updated',
      description: `Your new flexible target is ${minutes} min per week.`,
    });
  };

  const handleRestoreBackup = (
    entries: ActivityEntry[],
    settingsPatch?: Partial<AppSettings>
  ) => {
    const ok = replaceActivities(entries);
    if (!ok) {
      push({
        kind: 'error',
        title: 'Could not restore backup',
        description: 'Please check your browser storage space and try again.',
      });
      return;
    }
    if (settingsPatch) {
      const safePatch: Partial<AppSettings> = {};
      if (typeof settingsPatch.displayName === 'string' && settingsPatch.displayName.trim()) {
        safePatch.displayName = settingsPatch.displayName.trim().slice(0, 32);
      }
      if (
        typeof settingsPatch.weeklyGoalMinutes === 'number' &&
        settingsPatch.weeklyGoalMinutes >= 30 &&
        settingsPatch.weeklyGoalMinutes <= 840
      ) {
        safePatch.weeklyGoalMinutes = Math.round(settingsPatch.weeklyGoalMinutes);
      }
      if (settingsPatch.theme === 'light' || settingsPatch.theme === 'dark') {
        safePatch.theme = settingsPatch.theme;
      }
      if (settingsPatch.reminders) {
        safePatch.reminders = settingsPatch.reminders;
      }
      updateSettings(safePatch);
    }
    push({
      kind: 'success',
      title: 'Backup restored',
      description: `Loaded ${entries.length} ${entries.length === 1 ? 'activity' : 'activities'} cleanly.`,
    });
  };

  const handleClearAll = () => {
    const ok = clearAll();
    if (ok) {
      push({
        kind: 'info',
        title: 'All activity data cleared',
        description: 'Your local browser storage is now empty.',
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--fp-canvas)] text-[var(--fp-ink)]">
      {/* Desktop collapsible sidebar */}
      <Sidebar
        activePage={activePage}
        collapsed={settings.sidebarCollapsed}
        isDark={isDark}
        timerRunning={timer.isRunning}
        timerSeconds={liveSeconds}
        onNavigate={navigateTo}
        onToggleCollapse={toggleSidebar}
        onToggleTheme={toggleTheme}
      />

      {/* Main viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader
          activePage={activePage}
          isDark={isDark}
          drawerOpen={mobileDrawerOpen}
          timerRunning={timer.isRunning}
          timerSeconds={liveSeconds}
          onToggleDrawer={() => setMobileDrawerOpen((o) => !o)}
          onToggleTheme={toggleTheme}
          onNavigate={navigateTo}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-10 md:pt-7 lg:px-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              activities={activities}
              metrics={metrics}
              milestones={milestones}
              insights={insights}
              settings={settings}
              onNavigate={navigateTo}
              onEditActivity={(entry) => handleEditEntry(entry, 'dashboard')}
            />
          )}

          {activePage === 'log' && (
            <LogActivityPage
              isDark={isDark}
              editingEntry={editingEntry}
              prefill={logPrefill}
              formResetKey={formResetKey}
              onSave={handleSaveActivity}
              onCancelEdit={() => {
                setEditingEntry(null);
                setActivePage(returnPage);
              }}
              onDone={() => {
                if (editingEntry) {
                  setActivePage(returnPage);
                } else {
                  setActivePage('dashboard');
                }
              }}
            />
          )}

          {activePage === 'history' && (
            <HistoryPage
              activities={activities}
              isDark={isDark}
              onEdit={(entry) => handleEditEntry(entry, 'history')}
              onDelete={handleDeleteEntry}
              onNavigateLog={() => navigateTo('log')}
              onExportSuccess={(count) =>
                push({
                  kind: 'success',
                  title: 'CSV exported',
                  description: `Downloaded ${count} ${count === 1 ? 'session' : 'sessions'}.`,
                })
              }
              onExportError={() =>
                push({
                  kind: 'error',
                  title: 'Export failed',
                  description: 'Your browser blocked the download. Please try again.',
                })
              }
            />
          )}

          {activePage === 'timer' && (
            <TimerPage
              timer={timer}
              liveSeconds={liveSeconds}
              isDark={isDark}
              onStart={start}
              onPause={pause}
              onReset={reset}
              onSelectActivity={setActivityType}
              onSaveDirectly={handleTimerSaveDirect}
              onUseInLogForm={handleTimerUseInLog}
            />
          )}

          {activePage === 'goals' && (
            <GoalsPage
              metrics={metrics}
              isDark={isDark}
              onSaveGoal={handleSaveGoal}
            />
          )}

          {activePage === 'milestones' && (
            <MilestonesPage
              milestones={milestones}
              totalMinutes={metrics.totalMinutesAllTime}
              totalSessions={metrics.totalSessionsAllTime}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              settings={settings}
              activities={activities}
              onUpdateSettings={updateSettings}
              onRestoreBackup={handleRestoreBackup}
              onClearAllData={handleClearAll}
              onExportSuccess={(label, count) =>
                push({
                  kind: 'success',
                  title: label,
                  description: `Saved ${count} ${count === 1 ? 'session' : 'sessions'}.`,
                })
              }
              onNotifyError={(title, description) =>
                push({ kind: 'error', title, description })
              }
              onNotifySaved={(msg) =>
                push({
                  kind: 'success',
                  title: 'Settings updated',
                  description: msg,
                })
              }
            />
          )}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <MobileBottomNav
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenMore={() => setMobileDrawerOpen(true)}
      />

      <OfflineIndicator />
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
