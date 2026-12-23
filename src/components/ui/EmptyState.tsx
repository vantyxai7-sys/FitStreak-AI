import React from 'react';
import { Leaf } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--fp-border-strong)] bg-[var(--fp-surface-soft)]/70 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]">
        {icon ?? <Leaf className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-base font-bold text-[var(--fp-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--fp-ink-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="fp-focus mt-5 rounded-full bg-[var(--fp-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
