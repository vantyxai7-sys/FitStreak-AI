# FitStreak Pulse

**Move • Track • Achieve**

A modern, student-friendly, offline-first fitness and physical activity tracker designed to help you record everyday movement, understand your patterns, build balanced habits, and celebrate small milestones — all directly in your browser with no account or backend required.

## Features

- **Dashboard**: Welcome greeting, current date, 7-day total minutes, active days, flexible goal ring, current activity streak, average energy check-in, interactive Recharts graphs (`Last 7 Days` & `By Activity`), recent entries, milestone preview, and supportive daily insights.
- **Log Activity**: Full create & edit workflow for Walking, Running, Cycling, Yoga, Strength, Sports, and Other, with date & duration validation, quick duration presets, optional 1–5 energy check-in, and optional notes.
- **Activity History**: Search by type or notes, filter by category and date range, sort newest/oldest, live summary statistics, edit/delete with confirmation modal, safe CSV export, and clean empty states.
- **Workout Timer**: Accurate drift-free timer with Start, Pause, Resume, and Reset. Continues running accurately when navigating across sections, with one-tap save straight to History or prefill into the Log Activity form.
- **Goals & Progress**: Flexible weekly activity-minute target (30–840 min), animated progress ring, 7-day active/rest strip, and 4-week rolling trend chart.
- **Milestones**: Supportive consistency badges celebrating first steps, active weeks, variety, and cumulative minutes — never competitive pressure or unsafe exercise targets.
- **Smart Reminders & Insights**: Configurable in-app nudges, goal celebrations, weekly snapshots, and gentle rest reminders. No medical diagnoses or advice.
- **Settings & Themes**: Light and dark mode, display name, weekly goal configuration, reminder toggles, CSV backup export, clear-all confirmation, privacy notice, and in-app PWA install prompt.
- **Offline-Ready PWA**: Web App Manifest (`public/manifest.webmanifest`), PNG & maskable app icons (`public/icons/`), and offline-first service worker (`public/sw.js`).

## Privacy First

- All activity records, preferences, and timer state are stored locally in your browser via `localStorage`.
- No login, external database, tracking, or analytics are required.
- Note: Because data is stored locally in your browser, it does not automatically synchronize between devices. Use **Export CSV** in History or Settings to keep a backup copy.
- FitStreak Pulse does not include body-weight targets, appearance scoring, calorie restriction, or medical advice.

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

Standard local/preview build:

```bash
npm run build
npm run preview
```

GitHub Pages build (configured for the `/FitStreak-AI/` repository base path; GitHub Actions automatically matches the active repository name via `VITE_BASE_PATH`):

```bash
npm run build:pages
```

## Deploying to GitHub Pages

1. Open your repository at `https://github.com/vantyxai7-sys/FitStreak-AI`.
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FitStreak Pulse"
   git branch -M main
   git remote add origin https://github.com/vantyxai7-sys/FitStreak-AI.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. The included `.github/workflows/deploy.yml` workflow dynamically sets `VITE_BASE_PATH` from the repository name, runs `npm run build:pages`, and publishes your app to:
   `https://vantyxai7-sys.github.io/FitStreak-AI/`

## Android APK Download

This repository includes `.github/workflows/build-apk.yml`, which uses **Capacitor** and **Android Gradle** on GitHub Actions to compile a real, installable Android APK (`FitStreak-Pulse.apk`) every time you push to `main` (or trigger the workflow manually from the **Actions** tab):

- **Direct latest APK link (active after the first workflow run completes):**
  `https://github.com/vantyxai7-sys/FitStreak-AI/releases/latest/download/FitStreak-Pulse.apk`
- **All releases page:**
  `https://github.com/vantyxai7-sys/FitStreak-AI/releases`

On Android, you can also install FitStreak Pulse instantly without an APK by opening `https://vantyxai7-sys.github.io/FitStreak-AI/` in Chrome and choosing **Install app** / **Add to Home screen**.

## Project Structure

```text
fitstreak/
├── .github/workflows/
│   ├── build-apk.yml
│   └── deploy.yml
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── icon.svg
│   │   └── maskable-512.png
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── charts/
│   │   ├── layout/
│   │   └── ui/
│   ├── hooks/
│   ├── pages/
│   ├── styles/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── capacitor.config.ts
├── index.html
├── LICENSE
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

## License

MIT License — see [LICENSE](./LICENSE).
