'use client';

import { ReactNode } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { cn } from '@/lib/utils';

interface BaseNodeProps<D extends Record<string, unknown>> extends Omit<NodeProps, 'id'> {
  children: ReactNode;
  header: ReactNode;
  sourcePosition?: Position;
  targetPosition?: Position;
  nodeColor: string;
  statusColor: string;
  data: D;
  id?: string;
}

export function BaseNode<D extends Record<string, unknown>>({
  children,
  header,
  sourcePosition = Position.Right,
  targetPosition = Position.Left,
  nodeColor,
  data,
}: BaseNodeProps<D>) {
  const signalColor =
    data.status === 'RUNNING'
      ? 'var(--color-warning)'
      : data.status === 'COMPLETED'
      ? 'var(--color-success)'
      : data.status === 'ERROR'
      ? 'var(--color-danger)'
      : nodeColor;

  return (
    <div
      className={cn(
        'relative rounded-xl bg-[var(--color-bg-elevated)] border transition-[border-color,box-shadow] duration-150',
        'min-w-[280px] max-w-[320px] shadow-[var(--shadow-md)]',
        data.status === 'IDLE' && 'border-[var(--color-border)]',
        data.status === 'RUNNING' && 'border-[var(--color-warning)] ring-2 ring-[var(--color-warning)]/20',
        data.status === 'COMPLETED' && 'border-[var(--color-success)]/70',
        data.status === 'ERROR' && 'border-[var(--color-danger)] ring-2 ring-[var(--color-danger)]/15'
      )}
      style={{ width: '280px' }}
    >
      {/* Swiss Transit top signal strip */}
      <div
        className="h-[3px] w-full rounded-t-[11px] transition-colors duration-200"
        style={{ backgroundColor: signalColor }}
      />

      <Handle
        type="target"
        position={targetPosition}
        className={cn(
          '!w-3 !h-3 !rounded-full !border-2 !border-[var(--color-bg-elevated)] !shadow-sm',
          targetPosition === Position.Left && '!-left-1.5',
          targetPosition === Position.Right && '!-right-1.5',
          targetPosition === Position.Top && '!-top-1.5',
          targetPosition === Position.Bottom && '!-bottom-1.5'
        )}
        style={{ backgroundColor: nodeColor }}
      />

      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-[var(--color-border)]">
        {header}
      </div>

      {/* Body */}
      <div className="px-4 py-3">{children}</div>

      <Handle
        type="source"
        position={sourcePosition}
        className={cn(
          '!w-3 !h-3 !rounded-full !border-2 !border-[var(--color-bg-elevated)] !shadow-sm',
          sourcePosition === Position.Left && '!-left-1.5',
          sourcePosition === Position.Right && '!-right-1.5',
          sourcePosition === Position.Top && '!-top-1.5',
          sourcePosition === Position.Bottom && '!-bottom-1.5'
        )}
        style={{ backgroundColor: nodeColor }}
      />
    </div>
  );
}

interface NodeHeaderProps {
  icon: ReactNode;
  iconBgColor: string;
  iconColor: string;
  label: string;
  typeLabel: string;
  status: string;
  duration_ms?: number;
  children?: ReactNode;
}

export function NodeHeader({
  icon,
  iconBgColor,
  iconColor,
  label,
  typeLabel,
  status,
  duration_ms,
  children,
}: NodeHeaderProps) {
  const statusColors = {
    IDLE: { ring: 'border-[var(--color-border-strong)]/40', dot: 'bg-[var(--color-fg-subtle)]', pulse: false, label: 'IDLE' },
    RUNNING: { ring: 'border-[var(--color-warning)]', dot: 'bg-[var(--color-warning)]', pulse: true, label: 'RUNNING' },
    COMPLETED: { ring: 'border-[var(--color-success)]', dot: 'bg-[var(--color-success)]', pulse: false, label: 'DONE' },
    ERROR: { ring: 'border-[var(--color-danger)]', dot: 'bg-[var(--color-danger)]', pulse: false, label: 'ERROR' },
  };

  const config = statusColors[status as keyof typeof statusColors] || statusColors.IDLE;

  return (
    <>
      <div className="flex items-center justify-center w-7 h-7 rounded-lg shrink-0" style={{ backgroundColor: iconBgColor, color: iconColor }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[var(--color-fg)] truncate">{label}</p>
        <p className="text-[10px] text-[var(--color-fg-muted)] font-mono">{typeLabel}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Latency badge */}
        {status === 'COMPLETED' && duration_ms !== undefined && (
          <span className="px-1.5 py-0.5 rounded bg-[var(--color-success-light)] border border-[var(--color-success)]/25 text-[var(--color-success)] font-mono text-[10px] font-semibold tabular-nums tracking-tight animate-in fade-in duration-200">
            {duration_ms}ms
          </span>
        )}

        {/* Status Ring & Indicator */}
        <div className={`relative flex items-center justify-center w-4 h-4 rounded-full border ${config.ring} transition-colors duration-200`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot} transition-colors duration-200`} />
          {config.pulse && (
            <span className="absolute inset-0 rounded-full border border-[var(--color-warning)]/60 animate-ping" />
          )}
        </div>

        <span
          className={cn(
            'text-[9px] font-mono font-semibold tracking-widest',
            status === 'RUNNING'
              ? 'text-[var(--color-warning)]'
              : status === 'COMPLETED'
              ? 'text-[var(--color-success)]'
              : status === 'ERROR'
              ? 'text-[var(--color-danger)]'
              : 'text-[var(--color-fg-subtle)]'
          )}
        >
          {config.label}
        </span>
        {children}
      </div>
    </>
  );
}

export function NodeHandle({
  type,
  position = Position.Right,
  color = '#52525B',
}: {
  type: 'source' | 'target';
  position?: Position;
  color?: string;
}) {
  return (
    <Handle
      type={type}
      position={position}
      className="!w-3.5 !h-3.5 !rounded-full !border-2 !bg-[var(--color-bg-elevated)] !shadow-lg"
      style={{ borderColor: color + 'CC', boxShadow: `0 0 0 4px ${color}33` }}
    />
  );
}