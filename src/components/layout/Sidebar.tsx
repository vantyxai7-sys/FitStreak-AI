import React from 'react';
import {
  Award,
  Clock,
  Heart,
  History,
  Home,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Settings,
  Sun,
  Target,
} from 'lucide-react';
import type { PageId } from '../../types';
import { formatTimerDisplay } from '../../utils/date';
import { BrandLogo } from '../ui/BrandLogo';
import { PWAInstallButton } from '../ui/PWAInstallButton';

export const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'log', label: 'Log Activity', shortLabel: 'Log', icon: PlusCircle },
  { id: 'history', label: 'Activity History', shortLabel: 'History', icon: History },
  { id: 'timer', label: 'Workout Timer', shortLabel: 'Timer', icon: Clock },
  { id: 'goals', label: 'Goals & Progress', shortLabel: 'Goals', icon: Target },
  { id: 'milestones', label: 'Milestones', shortLabel: 'Badges', icon: Award },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

interface SidebarProps {
  activePage: PageId;
  collapsed: boolean;
  isDark: boolean;
  timerRunning: boolean;
  timerSeconds: number;
  onNavigate: (page: PageId) => void;
  onToggleCollapse: () => void;
  onToggleTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  collapsed,
  isDark,
  timerRunning,
  timerSeconds,
  onNavigate,
  onToggleCollapse,
  onToggleTheme,
}) => {
  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0 bg-[var(--fp-sidebar)] text-[var(--fp-sidebar-text)] border-r border-white/5 transition-[width] duration-200 ${
        collapsed ? 'md:w-[78px]' : 'md:w-[252px]'
      }`}
    >
      {/* Top Brand + Collapse toggle */}
      <div
        className={`flex items-center border-b border-white/10 px-4 py-4 ${
          collapsed ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="fp-focus rounded-xl text-left"
          aria-label="Go to FitStreak Pulse dashboard"
        >
          <BrandLogo compact={collapsed} />
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="fp-focus rounded-lg p-1.5 text-emerald-200/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="fp-focus rounded-lg p-2 text-emerald-200/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            const showTimerHint = item.id === 'timer' && (timerRunning || timerSeconds >= 1);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`fp-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    collapsed ? 'justify-center' : 'justify-between'
                  } ${
                    active
                      ? 'bg-[#19a35b] text-white shadow-sm'
                      : 'text-emerald-100/80 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && showTimerHint && (
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold ${
                        active ? 'text-lime-100' : 'text-lime-300'
                      }`}
                    >
                      {formatTimerDisplay(timerSeconds)}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom utilities */}
      <div className="space-y-3 border-t border-white/10 p-3">
        {!collapsed && <PWAInstallButton variant="sidebar" />}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={collapsed ? (isDark ? 'Light theme' : 'Dark theme') : undefined}
          className={`fp-focus flex w-full items-center gap-2.5 rounded-xl bg-white/8 px-3 py-2.5 text-sm font-medium text-emerald-50 transition-colors hover:bg-white/14 whitespace-nowrap ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <span className="flex items-center gap-2.5">
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-300 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 text-lime-200 shrink-0" />
            )}
            {!collapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
          </span>
          {!collapsed && (
            <span className="text-[11px] font-medium text-emerald-200/75">
              {isDark ? 'On' : 'Off'}
            </span>
          )}
        </button>

        {!collapsed && (
          <div className="flex flex-col items-center rounded-xl bg-[var(--fp-sidebar-deep)]/60 px-3 py-3 text-center">
            <Heart className="h-4 w-4 text-lime-300" aria-hidden="true" />
            <p className="mt-1.5 text-xs font-medium text-emerald-100/90">
              Stay Active, Stay Happy
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-200/60">
              Move gently and rest well
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
