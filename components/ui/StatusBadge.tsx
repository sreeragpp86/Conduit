'use client';

import { cn } from '@/lib/utils';
import type { NodeStatus } from '@/types';

export interface StatusBadgeProps {
  status: NodeStatus;
  durationMs?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

const statusConfig = {
  IDLE: {
    label: 'Idle',
    dotColor: 'bg-[var(--color-fg-subtle)]',
    textColor: 'text-[var(--color-fg-muted)]',
    borderColor: 'border-[var(--color-border)]',
    bgColor: 'bg-[var(--color-bg-subtle)]',
  },
  RUNNING: {
    label: 'Running',
    dotColor: 'bg-amber-500 animate-pulse',
    textColor: 'text-[var(--color-warning)]',
    borderColor: 'border-amber-500/35',
    bgColor: 'bg-[var(--color-warning-light)]',
  },
  COMPLETED: {
    label: 'Completed',
    dotColor: 'bg-emerald-600',
    textColor: 'text-[var(--color-success)]',
    borderColor: 'border-emerald-600/30',
    bgColor: 'bg-[var(--color-success-light)]',
  },
  ERROR: {
    label: 'Error',
    dotColor: 'bg-red-600',
    textColor: 'text-[var(--color-danger)]',
    borderColor: 'border-red-600/30',
    bgColor: 'bg-[var(--color-danger-light)]',
  },
};

const sizeStyles = {
  sm: {
    container: 'px-2 py-1',
    dot: 'w-1.5 h-1.5',
    gap: 'gap-1.5',
    text: 'text-[10px]',
  },
  md: {
    container: 'px-2.5 py-1.5',
    dot: 'w-2 h-2',
    gap: 'gap-2',
    text: 'text-xs',
  },
};

export function StatusBadge({
  status,
  durationMs,
  showLabel = true,
  size = 'md',
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const sizes = sizeStyles[size];

  return (
    <span
      className={cn(
        'inline-flex items-center',
        sizes.container,
        sizes.gap,
        'rounded-full',
        config.borderColor,
        config.bgColor,
        config.textColor,
        'font-mono'
      )}
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          'rounded-full flex-shrink-0',
          sizes.dot,
          config.dotColor
        )}
        aria-hidden="true"
      />
      {showLabel && <span className={sizes.text}>{config.label}</span>}
      {durationMs !== undefined && showLabel && (
        <span className={cn(sizes.text, 'opacity-70')}>
          · {formatDuration(durationMs)}
        </span>
      )}
    </span>
  );
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
}