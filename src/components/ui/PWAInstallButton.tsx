import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'surface';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'surface' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'sidebar'
            ? 'fp-focus flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25 whitespace-nowrap'
            : 'fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap'
        }
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--fp-border)] bg-[var(--fp-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="ios-install-title"
                className="font-display text-lg font-bold text-[var(--fp-ink)]"
              >
                Install on iPhone or iPad
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close instructions"
                className="fp-focus rounded-lg p-1 text-[var(--fp-ink-subtle)] hover:bg-[var(--fp-surface-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
              <li className="flex items-center gap-2">
                <span className="font-semibold text-[var(--fp-ink)]">1.</span>
                Tap the{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--fp-ink)]">
                  <Share className="h-3.5 w-3.5" aria-hidden="true" /> Share
                </span>{' '}
                button in Safari.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">2.</span> Scroll down and choose{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Add to Home Screen</span>.
              </li>
              <li>
                <span className="font-semibold text-[var(--fp-ink)]">3.</span> Tap{' '}
                <span className="font-semibold text-[var(--fp-ink)]">Add</span> to launch FitStreak
                Pulse like an app.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="fp-focus mt-5 w-full rounded-full bg-[var(--fp-accent)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--fp-accent-hover)]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
