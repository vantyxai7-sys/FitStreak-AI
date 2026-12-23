import React from 'react';
import { ENERGY_LABELS, type EnergyLevel } from '../../types';

interface EnergySelectorProps {
  value?: EnergyLevel;
  onChange: (value: EnergyLevel | undefined) => void;
  idPrefix?: string;
}

const LEVELS: EnergyLevel[] = [1, 2, 3, 4, 5];

export const EnergySelector: React.FC<EnergySelectorProps> = ({
  value,
  onChange,
  idPrefix = 'energy',
}) => {
  return (
    <div role="radiogroup" aria-label="Energy or mood check-in after activity">
      <div className="grid grid-cols-5 gap-2">
        {LEVELS.map((level) => {
          const selected = value === level;
          return (
            <button
              key={level}
              id={`${idPrefix}-${level}`}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(selected ? undefined : level)}
              className={`fp-focus flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                selected
                  ? 'border-[var(--fp-accent)] bg-[var(--fp-accent)] text-white shadow-sm'
                  : 'border-[var(--fp-border)] bg-[var(--fp-surface)] text-[var(--fp-ink)] hover:border-[var(--fp-border-strong)] hover:bg-[var(--fp-surface-soft)]'
              }`}
            >
              <span className="font-mono-tabular text-base font-bold leading-none">{level}</span>
              <span
                className={`mt-1 text-[11px] font-medium leading-none ${
                  selected ? 'text-emerald-50' : 'text-[var(--fp-ink-subtle)]'
                }`}
              >
                {ENERGY_LABELS[level]}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-[var(--fp-ink-subtle)]">
        Optional — click again to clear your check-in.
      </p>
    </div>
  );
};
