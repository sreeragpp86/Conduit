'use client';

import { useTheme as useThemeContext } from '@/app/providers/ThemeProvider';
import type { Theme, ResolvedTheme } from '@/types';

/**
 * Hook for accessing theme state and actions.
 * Must be used within a ThemeProvider.
 */
export function useTheme() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useThemeContext();

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
    isSystem: theme === 'system',
  };
}