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
  statusColor,
  data,
}: BaseNodeProps<D>) {

  return (
    <div
      className={cn(
        'relative rounded-xl bg-[var(--color-bg-elevated)] border shadow-xl shadow-black/40 transition-all duration-300',
        'min-w-[280px] max-w-[320px]',
        data.status === 'IDLE' && 'border-[var(--color-border)]',
        data.status === 'RUNNING' && `border-${statusColor}-400/80 ring-1 ring-${statusColor}-400/30`,
        data.status === 'COMPLETED' && `border-emerald-500/80`,
        data.status === 'ERROR' && `border-red-500/80`
      )}
      style={{ width: '280px' }}
    >
      <Handle
        type="target"
        position={targetPosition}
        className={cn(
          '!w-3.5 !h-3.5 !rounded-full !border-2 !bg-[var(--color-bg-elevated)] !shadow-lg',
          targetPosition === Position.Left && '!-left-1.5',
          targetPosition === Position.Right && '!-right-1.5',
          targetPosition === Position.Top && '!-top-1.5',
          targetPosition === Position.Bottom && '!-bottom-1.5'
        )}
        style={{ borderColor: statusColor + '/80', boxShadow: `0 0 0 4px ${statusColor}20` }}
      />

      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--color-border)]">
        {header}
      </div>

      {/* Body */}
      <div className="px-4 py-3">{children}</div>

      <Handle
        type="source"
        position={sourcePosition}
        className={cn(
          '!w-3.5 !h-3.5 !rounded-full !border-2 !bg-[var(--color-bg-elevated)] !shadow-lg',
          sourcePosition === Position.Left && '!-left-1.5',
          sourcePosition === Position.Right && '!-right-1.5',
          sourcePosition === Position.Top && '!-top-1.5',
          sourcePosition === Position.Bottom && '!-bottom-1.5'
        )}
        style={{ borderColor: nodeColor + '/80', boxShadow: `0 0 0 4px ${nodeColor}20` }}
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
    IDLE: { ring: 'border-white/20', dot: 'bg-white/30', pulse: false, label: 'IDLE' },
    RUNNING: { ring: 'border-amber-400/80', dot: 'bg-amber-400', pulse: true, label: 'RUNNING' },
    COMPLETED: { ring: 'border-emerald-500/80', dot: 'bg-emerald-400', pulse: false, label: 'DONE' },
    ERROR: { ring: 'border-red-500/80', dot: 'bg-red-400', pulse: false, label: 'ERROR' },
  };

  const config = statusColors[status as keyof typeof statusColors] || statusColors.IDLE;

  return (
    <>
      <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ backgroundColor: iconBgColor + '20', color: iconColor }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[var(--color-fg)] truncate">{label}</p>
        <p className="text-[10px] text-[var(--color-fg-muted)] font-mono">type:{typeLabel}</p>
      </div>
      <div className="flex items-center gap-1.5">
        {/* Latency badge */}
        {status === 'COMPLETED' && duration_ms !== undefined && (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400/90 font-mono text-[10px] font-medium tracking-tight animate-in fade-in duration-300">
            {duration_ms}ms
          </span>
        )}

        {/* Status Ring & Indicator */}
        <div className={`relative flex items-center justify-center w-5 h-5 rounded-full border ${config.ring} transition-all duration-300`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot} transition-colors duration-300`} />
          {config.pulse && (
            <span className="absolute inset-0 rounded-full border border-amber-400/50 animate-ping" />
          )}
        </div>

        <span
          className={`text-[9px] font-mono tracking-widest ${
            status === 'RUNNING'
              ? 'text-amber-400/80'
              : status === 'COMPLETED'
              ? 'text-emerald-400/80'
              : status === 'ERROR'
              ? 'text-red-400/80'
              : 'text-[var(--color-fg-subtle)]'
          }`}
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