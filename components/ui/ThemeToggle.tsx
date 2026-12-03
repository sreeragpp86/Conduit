'use client';

import { useTheme } from '@/hooks/useTheme';
import { Sun, Moon, Monitor } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { Button } from './Button';
import { cn } from '@/lib/utils';

export function ThemeToggle({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  const themes = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'system' as const, label: 'System', icon: Monitor },
  ] as const;

  const currentTheme = themes.find((t) => t.value === theme) || themes[1];

  return (
    <Tooltip
      content="Toggle theme (Light → Dark → System)"
      side="bottom"
      delay={300}
    >
      <Button
        variant="ghost"
        size={size}
        onClick={toggleTheme}
        aria-label={`Current theme: ${currentTheme.label}. Click to cycle.`}
        title={`Current: ${currentTheme.label}`}
      >
        <currentTheme.icon size={size === 'sm' ? 14 : size === 'md' ? 16 : 20} />
        <span className="sr-only">{currentTheme.label}</span>
      </Button>
    </Tooltip>
  );
}