import React from 'react';
import { Clock, History, Home, MoreHorizontal, PlusCircle } from 'lucide-react';
import type { PageId } from '../../types';

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenMore: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePage,
  onNavigate,
  onOpenMore,
}) => {
  const isMoreActive =
    activePage === 'goals' || activePage === 'milestones' || activePage === 'settings';

  const tabs: Array<{
    id: string;
    label: string;
    icon: React.FC<{ className?: string }>;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: Home,
      active: activePage === 'dashboard',
      onClick: () => onNavigate('dashboard'),
    },
    {
      id: 'log',
      label: 'Log',
      icon: PlusCircle,
      active: activePage === 'log',
      onClick: () => onNavigate('log'),
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      active: activePage === 'history',
      onClick: () => onNavigate('history'),
    },
    {
      id: 'timer',
      label: 'Timer',
      icon: Clock,
      active: activePage === 'timer',
      onClick: () => onNavigate('timer'),
    },
    {
      id: 'more',
      label: 'More',
      icon: MoreHorizontal,
      active: isMoreActive,
      onClick: onOpenMore,
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="pb-safe fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--fp-border)] bg-[var(--fp-surface)]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              aria-current={tab.active ? 'page' : undefined}
              className={`fp-focus flex min-h-[48px] flex-col items-center justify-center rounded-xl py-1 transition-colors ${
                tab.active
                  ? 'text-[var(--fp-accent)]'
                  : 'text-[var(--fp-ink-subtle)] hover:text-[var(--fp-ink)]'
              }`}
            >
              <Icon className="h-[21px] w-[21px]" aria-hidden="true" />
              <span className="mt-1 text-[11px] font-semibold leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
