'use client';

import { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Tooltip } from '@/components/ui/Tooltip';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Menu, X, Save, Download, Upload, Zap, Settings, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApiKeyModal } from '@/components/ApiKeyModal';

const BACKEND_URL = 'http://localhost:8000';

export function TopBar() {
  const {
    isExecuting,
    sidebarOpen,
    setSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    nodes,
    edges,
  } = useWorkflowStore();
  const [showApiKeys, setShowApiKeys] = useState(false);

  return (
    <>
      <header className={cn(
        'relative z-[200] shrink-0 flex items-center justify-between gap-4',
        'px-4 h-14 border-b border-[var(--color-border)]',
        'bg-[var(--color-bg-elevated)]/95 backdrop-blur-xl'
      )}>
        {/* Left: Mobile menu button + Brand + Workflow title */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile sidebar toggle */}
          <Tooltip content={sidebarOpen ? 'Close menu' : 'Open menu'} side="bottom" delay={200} className="lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </Button>
          </Tooltip>

          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--color-fg)] text-[var(--color-bg-elevated)] shadow-sm">
              <Zap size={16} />
            </div>
            <div className="hidden sm:block leading-tight">
              <h1 className="text-sm font-bold text-[var(--color-fg)] tracking-[-0.02em] whitespace-nowrap">Conduit</h1>
              <p className="text-[10px] font-mono uppercase tracking-[0.06em] text-[var(--color-fg-muted)] whitespace-nowrap">DAG Workflow Engine</p>
            </div>
          </div>

          {/* Workflow title (editable in future) */}
          <div className="hidden md:flex items-center px-3 py-1.5 rounded-lg bg-[var(--color-bg-subtle)] border border-[var(--color-border)] shrink-0">
            <span className="text-xs font-mono text-[var(--color-fg-muted)] whitespace-nowrap">Untitled Workflow</span>
          </div>
        </div>

        {/* Right: Actions + Theme + Status */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Save/Export buttons */}
          <Tooltip content="Save workflow" side="bottom" delay={200}>
            <Button variant="ghost" size="sm" aria-label="Save workflow">
              <Save size={16} />
            </Button>
          </Tooltip>

          <Tooltip content="Export workflow" side="bottom" delay={200}>
            <Button variant="ghost" size="sm" aria-label="Export workflow">
              <Download size={16} />
            </Button>
          </Tooltip>

          <Tooltip content="Import workflow" side="bottom" delay={200}>
            <Button variant="ghost" size="sm" aria-label="Import workflow">
              <Upload size={16} />
            </Button>
          </Tooltip>

          <div className="w-px h-5 bg-[var(--color-border)] mx-1" />

          {/* Settings */}
          <Tooltip content="Settings (API Keys)" side="bottom" delay={200}>
            <Button variant="ghost" size="sm" onClick={() => setShowApiKeys(true)} aria-label="Settings">
              <Settings size={16} />
            </Button>
          </Tooltip>

          {/* Theme toggle */}
          <ThemeToggle size="sm" />

          <div className="w-px h-5 bg-[var(--color-border)] mx-1" />

          {/* Backend status */}
          <BackendStatusIndicator />

          <div className="w-px h-5 bg-[var(--color-border)] mx-1" />

          {/* Execute button */}
          <ExecuteButton />
        </div>
      </header>

      {/* API Keys Modal */}
      <ApiKeyModal
        isOpen={showApiKeys}
        onClose={() => setShowApiKeys(false)}
      />
    </>
  );
}

function BackendStatusIndicator() {
  const [isOperational, setIsOperational] = useState<boolean | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      const start = performance.now();
      try {
        const res = await fetch(`${BACKEND_URL}/health`, { cache: 'no-store' });
        const roundtrip = Math.round(performance.now() - start);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setIsOperational(data.status === 'operational');
            setLatency(roundtrip);
          }
        } else {
          if (isMounted) setIsOperational(false);
        }
      } catch {
        if (isMounted) {
          setIsOperational(false);
          setLatency(null);
        }
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <Tooltip
      content={isOperational === true
        ? `Backend operational (${latency}ms)`
        : isOperational === false
        ? 'Backend offline'
        : 'Checking...'}
      side="bottom"
      delay={300}
    >
      <span className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-mono text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors">
        <span className="relative flex h-2 w-2">
          {isOperational === true && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
          )}
          <span
            className={cn(
              'relative inline-flex rounded-full h-2 w-2',
              isOperational === true ? 'bg-emerald-600' :
              isOperational === false ? 'bg-red-600' :
              'bg-amber-500'
            )}
          />
        </span>
      </span>
    </Tooltip>
  );
}

function ExecuteButton() {
  const { isExecuting, executeDAG } = useWorkflowStore();

  return (
    <Tooltip
      content={isExecuting ? 'Executing workflow...' : 'Execute DAG (⌘Enter)'}
      side="bottom"
      delay={200}
    >
      <Button
        onClick={executeDAG}
        disabled={isExecuting}
        variant={isExecuting ? 'secondary' : 'primary'}
        size="md"
        leftIcon={<Play size={14} />}
        className={cn(
          'gap-2 font-semibold',
          isExecuting && 'border-amber-500/40 bg-[var(--color-warning-light)] text-[var(--color-warning)]'
        )}
      >
        {isExecuting ? 'Executing…' : 'Execute'}
      </Button>
    </Tooltip>
  );
}