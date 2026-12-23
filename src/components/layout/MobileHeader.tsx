import React from 'react';
import { Clock, Menu, Moon, Sun, X } from 'lucide-react';
import type { PageId } from '../../types';
import { formatTimerDisplay } from '../../utils/date';
import { BrandLogo } from '../ui/BrandLogo';
import { PWAInstallButton } from '../ui/PWAInstallButton';
import { NAV_ITEMS } from './Sidebar';

interface MobileHeaderProps {
  activePage: PageId;
  isDark: boolean;
  drawerOpen: boolean;
  timerRunning: boolean;
  timerSeconds: number;
  onToggleDrawer: () => void;
  onToggleTheme: () => void;
  onNavigate: (page: PageId) => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  activePage,
  isDark,
  drawerOpen,
  timerRunning,
  timerSeconds,
  onToggleDrawer,
  onToggleTheme,
  onNavigate,
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--fp-border)] bg-[var(--fp-surface)]/92 px-4 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="fp-focus rounded-xl"
          aria-label="Go to dashboard"
        >
          <BrandLogo onLight />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {(timerRunning || timerSeconds >= 1) && (
            <button
              type="button"
              onClick={() => onNavigate('timer')}
              className="fp-focus flex items-center gap-1 rounded-full bg-[var(--fp-accent-soft)] px-2.5 py-1.5 font-mono-tabular text-xs font-semibold text-[var(--fp-accent)]"
              aria-label="Open active workout timer"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatTimerDisplay(timerSeconds)}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="fp-focus flex h-10 w-10 items-center justify-center rounded-xl text-[var(--fp-ink-muted)] hover:bg-[var(--fp-surface-soft)]"
          >
            {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onToggleDrawer}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="fp-focus flex h-10 w-10 items-center justify-center rounded-xl text-[var(--fp-ink)] hover:bg-[var(--fp-surface-soft)]"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-down drawer for full navigation access */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs md:hidden"
          onClick={onToggleDrawer}
        >
          <nav
            aria-label="All sections"
            className="absolute left-0 right-0 top-14 rounded-b-3xl border-b border-white/10 bg-[var(--fp-sidebar)] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ul className="grid grid-cols-1 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        onToggleDrawer();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`fp-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#19a35b] text-white'
                          : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 pt-3 border-t border-white/10">
              <PWAInstallButton variant="sidebar" />
            </div>
          </nav>
        </div>
      )}
    </>
  );
};
