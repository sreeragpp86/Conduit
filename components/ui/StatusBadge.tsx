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
    dotColor: 'bg-white/30 [data-theme="light"]:bg-gray-400',
    textColor: 'text-white/50 [data-theme="light"]:text-gray-500',
    borderColor: 'border-white/10 [data-theme="light"]:border-gray-200',
    bgColor: 'bg-white/5 [data-theme="light"]:bg-gray-50',
  },
  RUNNING: {
    label: 'Running',
    dotColor: 'bg-amber-400 animate-pulse',
    textColor: 'text-amber-400 [data-theme="light"]:text-amber-600',
    borderColor: 'border-amber-500/30 [data-theme="light"]:border-amber-200',
    bgColor: 'bg-amber-500/10 [data-theme="light"]:bg-amber-50',
  },
  COMPLETED: {
    label: 'Completed',
    dotColor: 'bg-emerald-400',
    textColor: 'text-emerald-400 [data-theme="light"]:text-emerald-600',
    borderColor: 'border-emerald-500/30 [data-theme="light"]:border-emerald-200',
    bgColor: 'bg-emerald-500/10 [data-theme="light"]:bg-emerald-50',
  },
  ERROR: {
    label: 'Error',
    dotColor: 'bg-red-400',
    textColor: 'text-red-400 [data-theme="light"]:text-red-600',
    borderColor: 'border-red-500/30 [data-theme="light"]:border-red-200',
    bgColor: 'bg-red-500/10 [data-theme="light"]:bg-red-50',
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