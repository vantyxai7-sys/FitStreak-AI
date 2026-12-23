import React, { useState } from 'react';
import { Download, ExternalLink, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const APK_DOWNLOAD_URL =
  'https://github.com/vantyxai7-sys/FitStreak-AI/releases/latest/download/FitStreak-Pulse.apk';
export const APK_RELEASES_URL =
  'https://github.com/vantyxai7-sys/FitStreak-AI/releases';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'surface';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'surface' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'sidebar'
            ? 'fp-focus flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25 whitespace-nowrap'
            : 'fp-focus inline-flex items-center gap-2 rounded-full bg-[var(--fp-accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-accent-hover)] whitespace-nowrap'
        }
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Install / Get App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--fp-border)] bg-[var(--fp-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2
                  id="install-guide-title"
                  className="font-display text-lg font-bold text-[var(--fp-ink)]"
                >
                  Install FitStreak Pulse
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close instructions"
                className="fp-focus rounded-lg p-1 text-[var(--fp-ink-subtle)] hover:bg-[var(--fp-surface-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
                <li className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--fp-ink)]">1.</span>
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--fp-ink)]">
                    <Share className="h-3.5 w-3.5" aria-hidden="true" /> Share
                  </span>{' '}
                  button in Safari.
                </li>
                <li>
                  <span className="font-semibold text-[var(--fp-ink)]">2.</span> Scroll down and tap{' '}
                  <span className="font-semibold text-[var(--fp-ink)]">Add to Home Screen</span>.
                </li>
                <li>
                  <span className="font-semibold text-[var(--fp-ink)]">3.</span> Tap{' '}
                  <span className="font-semibold text-[var(--fp-ink)]">Add</span> to open FitStreak
                  Pulse offline like a native app.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--fp-ink-muted)]">
                <li>
                  <span className="font-semibold text-[var(--fp-ink)]">Android Chrome / Edge:</span>{' '}
                  Open the browser menu (⋮) and tap <span className="font-semibold text-[var(--fp-ink)]">Install app</span> or <span className="font-semibold text-[var(--fp-ink)]">Add to Home screen</span>.
                </li>
                <li>
                  <span className="font-semibold text-[var(--fp-ink)]">Desktop Chrome / Edge:</span>{' '}
                  Click the install icon in the address bar on the right side.
                </li>
              </ol>
            )}

            <div className="mt-5 rounded-xl border border-[var(--fp-border)] bg-[var(--fp-surface-soft)] p-4">
              <p className="text-xs font-semibold text-[var(--fp-ink)]">
                Android APK Release
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fp-ink-muted)]">
                After pushing this project to GitHub, the included Android build workflow automatically publishes an installable APK to your Releases page.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={APK_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fp-focus inline-flex items-center gap-1.5 rounded-full bg-[var(--fp-accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--fp-accent-hover)] whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download APK</span>
                </a>
                <a
                  href={APK_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fp-focus inline-flex items-center gap-1.5 rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fp-ink)] hover:bg-[var(--fp-surface-hover)] whitespace-nowrap"
                >
                  <span>View Releases</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="fp-focus mt-4 w-full rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] py-2.5 text-sm font-semibold text-[var(--fp-ink)] hover:bg-[var(--fp-surface-soft)]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
