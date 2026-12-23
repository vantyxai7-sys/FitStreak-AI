import React, { useMemo, useState } from 'react';
import type { ActivityDraft, ActivityEntry, ActivityType, PageId } from './types';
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

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ActivityEntry | null>(null);
  const [logPrefill, setLogPrefill] = useState<Partial<ActivityDraft> | null>(null);

  const { toasts, push, dismiss } = useToast();
  const { settings, updateSettings, toggleTheme, toggleSidebar } = useSettings();
  const { activities, addActivity, updateActivity, deleteActivity, clearAll } = useActivities(
    () => {
      push({
        kind: 'info',
        title: 'Storage recovered',
        description: 'Some unreadable saved entries were safely skipped.',
      });
    }
  );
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
    if (page !== 'log') {
      setEditingEntry(null);
      setLogPrefill(null);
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
    } else {
      push({
        kind: 'error',
        title: 'Could not save activity',
        description: 'Please check your browser storage space and try again.',
      });
    }
    return ok;
  };

  const handleEditEntry = (entry: ActivityEntry) => {
    setEditingEntry(entry);
    setLogPrefill(null);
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
    const { ok } = addActivity({
      type,
      date: getTodayISO(),
      duration: minutes,
      notes: 'Timed with FitStreak Pulse Workout Timer',
    });
    if (ok) {
      reset();
      push({
        kind: 'success',
        title: 'Workout saved',
        description: `${minutes} min of ${type} added to your history.`,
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
    pause();
    setEditingEntry(null);
    setLogPrefill({
      type,
      date: getTodayISO(),
      duration: minutes,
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
              onEditActivity={handleEditEntry}
            />
          )}

          {activePage === 'log' && (
            <LogActivityPage
              isDark={isDark}
              editingEntry={editingEntry}
              prefill={logPrefill}
              onSave={handleSaveActivity}
              onCancelEdit={() => {
                setEditingEntry(null);
                setActivePage('history');
              }}
              onDone={() => {
                if (editingEntry) {
                  setActivePage('history');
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
              onEdit={handleEditEntry}
              onDelete={handleDeleteEntry}
              onNavigateLog={() => navigateTo('log')}
              onExportSuccess={(count) =>
                push({
                  kind: 'success',
                  title: 'CSV exported',
                  description: `Downloaded ${count} ${count === 1 ? 'session' : 'sessions'}.`,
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
              onClearAllData={handleClearAll}
              onExportSuccess={(count) =>
                push({
                  kind: 'success',
                  title: 'CSV exported',
                  description: `Downloaded ${count} ${count === 1 ? 'session' : 'sessions'}.`,
                })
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
