'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { STORAGE_KEYS } from '@/lib/tracking';

export type TextSize = '0' | '1' | '2';
export type DisplayTheme = 'system' | 'light' | 'dark';

const COLOR_SCHEME = '(prefers-color-scheme: dark)';
const DISPLAY_EVENT = 'mmp-display-change';
const INITIAL_SNAPSHOT = '0:system:false';

function readSnapshot(): string {
  const { fs = '0', theme = 'system' } = document.documentElement.dataset;
  const dark = theme === 'dark' || (theme === 'system' && matchMedia(COLOR_SCHEME).matches);
  return `${fs}:${theme}:${dark}`;
}

function applySettings(size: TextSize, theme: DisplayTheme) {
  const { dataset } = document.documentElement;
  dataset.fs = size;
  if (theme === 'system') delete dataset.theme;
  else dataset.theme = theme;
}

function subscribe(notify: () => void) {
  const media = matchMedia(COLOR_SCHEME);
  const syncStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEYS.display && event.key !== null) return;
    try {
      const saved = JSON.parse(event.newValue ?? '{}') ?? {};
      const size = String(saved.fs);
      applySettings(
        size === '1' || size === '2' ? size : '0',
        saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : 'system',
      );
      notify();
    } catch {
      // Keep the current preferences when storage contains malformed data.
    }
  };
  window.addEventListener(DISPLAY_EVENT, notify);
  window.addEventListener('storage', syncStorage);
  media.addEventListener('change', notify);
  return () => {
    window.removeEventListener(DISPLAY_EVENT, notify);
    window.removeEventListener('storage', syncStorage);
    media.removeEventListener('change', notify);
  };
}

function saveSettings(size: TextSize, theme: DisplayTheme) {
  applySettings(size, theme);
  try {
    localStorage.setItem(STORAGE_KEYS.display, JSON.stringify({ fs: size, theme: theme === 'system' ? undefined : theme }));
  } catch {
    // Preferences still apply for this page when storage is unavailable.
  }
  window.dispatchEvent(new Event(DISPLAY_EVENT));
}

interface DisplaySettings {
  size: TextSize;
  theme: DisplayTheme;
  isDark: boolean;
  setSize: (size: TextSize) => void;
  setTheme: (theme: DisplayTheme) => void;
}

const DisplaySettingsContext = createContext<DisplaySettings | null>(null);

export function DisplaySettingsProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => INITIAL_SNAPSHOT);
  const [size, theme, dark] = snapshot.split(':') as [TextSize, DisplayTheme, string];

  return (
    <DisplaySettingsContext.Provider value={{
      size, theme, isDark: dark === 'true',
      setSize: (next) => saveSettings(next, theme),
      setTheme: (next) => saveSettings(size, next),
    }}>
      {children}
    </DisplaySettingsContext.Provider>
  );
}

export function useDisplaySettings(): DisplaySettings {
  const value = useContext(DisplaySettingsContext);
  if (!value) throw new Error('useDisplaySettings requires DisplaySettingsProvider.');
  return value;
}
