'use client';

import { NodeStatus } from '@/store/workflowStore';

interface Props {
  status: NodeStatus;
  duration_ms?: number;
}

const statusConfig = {
  IDLE: { ring: 'border-[var(--color-border-strong)]/40', dot: 'bg-[var(--color-fg-subtle)]', pulse: false, label: 'IDLE' },
  RUNNING: { ring: 'border-[var(--color-warning)]', dot: 'bg-[var(--color-warning)]', pulse: true, label: 'RUNNING' },
  COMPLETED: { ring: 'border-[var(--color-success)]', dot: 'bg-[var(--color-success)]', pulse: false, label: 'DONE' },
  ERROR: { ring: 'border-[var(--color-danger)]', dot: 'bg-[var(--color-danger)]', pulse: false, label: 'ERROR' },
};

export function NodeStatusRing({ status, duration_ms }: Props) {
  const config = statusConfig[status];
  return (
    <div className="flex items-center gap-1.5">
      {/* Latency Telemetry Badge */}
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
            ? 'text-[var(--color-warning)]'
            : status === 'COMPLETED'
            ? 'text-[var(--color-success)]'
            : status === 'ERROR'
            ? 'text-[var(--color-danger)]'
            : 'text-[var(--color-fg-subtle)]'
        }`}
      >
        {config.label}
      </span>
    </div>
  );
}
