import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import type { Theme, ResolvedTheme, ThemeState } from '@/types';

const STORAGE_KEY = 'conduit_theme';

function isValidTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}

const safeThemeStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(name);
      if (!raw) return null;
      if (isValidTheme(raw)) {
        return JSON.stringify({ state: { theme: raw }, version: 0 });
      }
      if (raw.length > 1024) {
        localStorage.removeItem(name);
        return null;
      }
      const parsed = JSON.parse(raw);
      if (!isValidTheme(parsed?.state?.theme)) {
        localStorage.removeItem(name);
        return null;
      }
      return raw;
    } catch {
      try {
        localStorage.removeItem(name);
      } catch {}
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(name, value);
    } catch {}
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(name);
    } catch {}
  },
};

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === 'system') return getSystemTheme();
  return theme;
}

function applyTheme(resolvedTheme: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', resolvedTheme);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'light',

      setTheme: (theme: Theme) => {
        const nextTheme = isValidTheme(theme) ? theme : 'system';
        const resolved = resolveTheme(nextTheme);
        applyTheme(resolved);
        set({ theme: nextTheme, resolvedTheme: resolved });
      },

      toggleTheme: () => {
        const { theme } = get();
        const themes: Theme[] = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        get().setTheme(nextTheme);
      },

      initialize: () => {
        if (typeof window === 'undefined') return;

        const currentTheme = get().theme;
        const initialTheme = isValidTheme(currentTheme) ? currentTheme : 'system';
        const resolved = resolveTheme(initialTheme);

        applyTheme(resolved);
        if (currentTheme !== initialTheme || get().resolvedTheme !== resolved) {
          set({ theme: initialTheme, resolvedTheme: resolved });
        }

        // Listen for system theme changes
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
          const { theme } = get();
          if (theme === 'system') {
            const nextResolved = getSystemTheme();
            applyTheme(nextResolved);
            set({ resolvedTheme: nextResolved });
          }
        };

        mediaQuery.addEventListener?.('change', handleChange);
        return () => mediaQuery.removeEventListener?.('change', handleChange);
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeThemeStorage),
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const validTheme = isValidTheme(state.theme) ? state.theme : 'system';
          state.theme = validTheme;
          const resolved = resolveTheme(validTheme);
          applyTheme(resolved);
          state.resolvedTheme = resolved;
        }
      },
    }
  )
);