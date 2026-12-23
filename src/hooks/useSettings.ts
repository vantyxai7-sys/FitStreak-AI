import { useCallback, useEffect, useState } from 'react';
import type { AppSettings } from '../types';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../utils/storage';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // Sync `.dark` class on <html> whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      reminders: patch.reminders ? { ...prev.reminders, ...patch.reminders } : prev.reminders,
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleSidebar = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      theme: prev.theme,
    }));
  }, []);

  return {
    settings,
    updateSettings,
    toggleTheme,
    toggleSidebar,
    resetSettings,
  };
}
