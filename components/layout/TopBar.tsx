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
        'sticky top-0 z-[200] flex items-center justify-between gap-4',
        'px-4 py-3 border-b border-white/10 [data-theme=light]:border-gray-200',
        'bg-white/5 [data-theme=light]:bg-white/80 backdrop-blur-xl',
        sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-[280px]'
      )}>
        {/* Left: Brand + Mobile menu button */}
        <div className="flex items-center gap-4">
          {/* Mobile sidebar toggle */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>

          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600">
              <Zap size={16} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-white tracking-tight">Conduit</h1>
              <p className="text-[10px] font-mono text-white/40">DAG Workflow Engine</p>
            </div>
          </div>

          {/* Workflow title (editable in future) */}
          <div className="hidden md:block px-3 py-1.5 rounded-lg bg-white/5 [data-theme=light]:bg-gray-100 border border-white/10 [data-theme=light]:border-gray-200">
            <span className="text-xs font-mono text-white/60 [data-theme=light]:text-gray-500">Untitled Workflow</span>
          </div>
        </div>

        {/* Right: Actions + Theme + Status */}
        <div className="flex items-center gap-2">
          {/* Save/Export buttons */}
          <Tooltip content="Save workflow" side="bottom" delay={300}>
            <Button variant="ghost" size="sm" aria-label="Save workflow">
              <Save size={16} />
            </Button>
          </Tooltip>

          <Tooltip content="Export workflow" side="bottom" delay={300}>
            <Button variant="ghost" size="sm" aria-label="Export workflow">
              <Download size={16} />
            </Button>
          </Tooltip>

          <Tooltip content="Import workflow" side="bottom" delay={300}>
            <Button variant="ghost" size="sm" aria-label="Import workflow">
              <Upload size={16} />
            </Button>
          </Tooltip>

          <div className="w-px h-6 bg-white/10 [data-theme=light]:bg-gray-200 mx-1" />

          {/* Settings */}
          <Tooltip content="Settings (API Keys)" side="bottom" delay={300}>
            <Button variant="ghost" size="sm" onClick={() => setShowApiKeys(true)} aria-label="Settings">
              <Settings size={16} />
            </Button>
          </Tooltip>

          {/* Theme toggle */}
          <ThemeToggle size="sm" />

          <div className="w-px h-6 bg-white/10 [data-theme=light]:bg-gray-200 mx-1" />

          {/* Backend status */}
          <BackendStatusIndicator />

          <div className="w-px h-6 bg-white/10 [data-theme=light]:bg-gray-200 mx-1" />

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
      <span className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-mono text-white/60 hover:text-white/90 transition-colors">
        <span className="relative flex h-2 w-2">
          {isOperational === true && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          )}
          <span
            className={cn(
              'relative inline-flex rounded-full h-2 w-2',
              isOperational === true ? 'bg-emerald-500' :
              isOperational === false ? 'bg-red-500' :
              'bg-amber-400'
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
      content={isExecuting ? 'Executing...' : 'Execute DAG (⌘Enter)'}
      side="bottom"
      delay={300}
    >
      <Button
        onClick={executeDAG}
        disabled={isExecuting}
        size="md"
        leftIcon={<Play size={14} />}
        className={cn(
          'gap-2',
          isExecuting
            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            : 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500'
        )}
      >
        {isExecuting ? 'Executing…' : 'Execute'}
      </Button>
    </Tooltip>
  );
}