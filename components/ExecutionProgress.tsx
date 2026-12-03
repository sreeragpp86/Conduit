'use client';

import { useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { X, Loader2, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { AnimatePresence, motion } from 'framer-motion';

export function ExecutionProgress() {
  const { executionProgress, isExecuting, setIsExecuting, resetWorkflow, nodes, setExecutionProgress } = useWorkflowStore();

  const isCompleted = !isExecuting && executionProgress && executionProgress.completed === executionProgress.total;

  // Auto-dismiss completed state after 5 seconds
  useEffect(() => {
    if (isCompleted) {
      const timer = setTimeout(() => {
        setExecutionProgress(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isCompleted, setExecutionProgress]);

  if (!executionProgress && !isExecuting) return null;

  const progress = executionProgress
    ? Math.round((executionProgress.completed / executionProgress.total) * 100)
    : 0;

  const elapsed = executionProgress ? Math.round((Date.now() - executionProgress.startTime) / 1000) : 0;
  const elapsedStr = `${Math.floor(elapsed / 60)}:${(elapsed % 60).toString().padStart(2, '0')}`;

  const handleCancel = () => {
    setIsExecuting(false);
    setExecutionProgress(null);
    resetWorkflow();
  };

  const handleDismiss = () => {
    setExecutionProgress(null);
  };

  const handleMinimize = () => {
    console.log('Minimize progress');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={cn(
          'absolute top-4 right-4 z-[100] w-80',
          'bg-[var(--color-bg-elevated)]/95 backdrop-blur-xl border border-[var(--color-border)] rounded-xl shadow-2xl',
          'overflow-hidden'
        )}
        role="status"
        aria-live="polite"
        aria-label="Execution progress"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            {isCompleted ? (
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--color-success-light)] text-[var(--color-success)]">
                <CheckCircle size={14} />
              </div>
            ) : (
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                <Loader2 size={14} className="animate-spin" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-[var(--color-fg)]">
                {isCompleted ? 'Execution Complete' : 'Executing Workflow'}
              </p>
              <p className="text-[11px] font-mono text-[var(--color-fg-muted)]">
                {executionProgress ? `${executionProgress.completed} / ${executionProgress.total} nodes` : 'Starting...'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {!isCompleted && (
              <Tooltip content="Minimize" side="left" delay={300}>
                <Button variant="ghost" size="xs" onClick={handleMinimize} aria-label="Minimize">
                  <ChevronUp size={12} />
                </Button>
              </Tooltip>
            )}
            <Tooltip content={isCompleted ? 'Dismiss' : 'Cancel execution'} side="left" delay={300}>
              <Button variant="ghost" size="xs" onClick={isCompleted ? handleDismiss : handleCancel} aria-label={isCompleted ? 'Dismiss' : 'Cancel execution'}>
                <X size={12} />
              </Button>
            </Tooltip>
          </div>
        </div>

        {isCompleted ? (
          // Complete State
          <div className="px-4 py-3 space-y-3 border-t border-[var(--color-border)] bg-emerald-500/5">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle size={16} />
              <span className="text-sm font-medium">Execution completed successfully</span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--color-fg-subtle)]">
              <span>Total time: {elapsedStr}</span>
              <span>{executionProgress?.total || 0} nodes executed</span>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handleDismiss}
              className="w-full"
            >
              Dismiss
            </Button>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="px-4 py-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-fg-muted)]">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-[var(--color-bg-subtle)] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[var(--color-primary)] rounded-full transition-[width] duration-200"
                  style={{ width: `${progress}%` }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[var(--color-fg-subtle)]">
                <span>Elapsed: {elapsedStr}</span>
                {executionProgress && executionProgress.currentNode && (
                  <span>Current: {executionProgress.currentNode}</span>
                )}
              </div>
            </div>

            {/* Node Status List */}
            {executionProgress && (
              <div className="px-4 pb-4 max-h-48 overflow-y-auto border-t border-[var(--color-border)]">
                <div className="space-y-1.5">
                  {nodes.map((node) => {
                    const status = node.data.status;
                    let icon: React.ReactNode;
                    let statusClass: string;

                    switch (status) {
                      case 'COMPLETED':
                        icon = <CheckCircle size={12} className="text-emerald-400" />;
                        statusClass = 'text-emerald-400';
                        break;
                      case 'RUNNING':
                        icon = <Loader2 size={12} className="text-amber-400 animate-spin" />;
                        statusClass = 'text-amber-400';
                        break;
                      case 'ERROR':
                        icon = <AlertCircle size={12} className="text-red-400" />;
                        statusClass = 'text-red-400';
                        break;
                      default:
                        icon = <span className="w-3 h-3 rounded-full border border-white/20" />;
                        statusClass = 'text-[var(--color-fg-subtle)]';
                    }

                    return (
                      <div
                        key={node.id}
                        className={cn(
                          'flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono transition-colors',
                          executionProgress.currentNode === node.id
                            ? 'bg-[var(--color-bg-subtle)]'
                            : 'hover:bg-[var(--color-bg-subtle)]'
                        )}
                      >
                        {icon}
                        <span className={cn('truncate flex-1', statusClass)}>{node.data.label}</span>
                        {node.data.duration_ms && status === 'COMPLETED' && (
                          <span className="text-[10px] text-emerald-400/80">{node.data.duration_ms}ms</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}