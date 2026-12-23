import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register offline-first service worker cleanly under both '/' and '/FitStreak-AI/'
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Fail silently if service workers are blocked in restricted contexts
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
