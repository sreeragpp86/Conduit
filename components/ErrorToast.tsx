'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { AlertTriangle, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { motion, AnimatePresence } from 'framer-motion';

interface ExecutionError {
  nodeId: string;
  nodeLabel: string;
  message: string;
  timestamp: number;
}

export function ErrorToast() {
  const { nodes, isExecuting, setIsExecuting, resetWorkflow, setNodeStatus } = useWorkflowStore();

  // Find nodes with ERROR status
  const errorNodes = nodes.filter((n) => n.data.status === 'ERROR');
  const latestError = errorNodes[errorNodes.length - 1];

  if (!latestError) return null;

  const handleRetry = () => {
    // Reset the failed node to IDLE and restart execution
    setNodeStatus(latestError.id, 'IDLE');
    // Execution will be restarted via the execute button
  };

  const handleDismiss = () => {
    // Reset the failed node to IDLE
    setNodeStatus(latestError.id, 'IDLE');
  };

  const handleCancel = () => {
    setIsExecuting(false);
    resetWorkflow();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={cn(
          'absolute bottom-4 left-4 z-[100] w-80',
          'bg-[var(--color-bg-elevated)] border border-[var(--color-danger)]/40 rounded-xl shadow-[var(--shadow-lg)]',
          'overflow-hidden'
        )}
        role="alert"
        aria-live="assertive"
        aria-label="Execution error"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-danger)]/20 bg-[var(--color-danger-light)]">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--color-danger)]/15 text-[var(--color-danger)]">
              <AlertTriangle size={14} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-danger)]">Execution Failed</p>
              <p className="text-[11px] font-mono text-[var(--color-fg-muted)]">{latestError?.data.label || 'Unknown node'}</p>
            </div>
          </div>
          <Tooltip content="Cancel execution" side="left" delay={200}>
            <Button variant="ghost" size="xs" onClick={handleCancel} aria-label="Cancel execution">
              <X size={12} className="text-[var(--color-danger)]" />
            </Button>
          </Tooltip>
        </div>

        {/* Error Message */}
        <div className="px-4 py-3">
          <p className="text-sm text-[var(--color-fg)] mb-3">{latestError?.data.error || 'An unknown error occurred during execution'}</p>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleRetry}
              className="flex-1 gap-1.5"
              disabled={isExecuting}
            >
              <RotateCcw size={12} />
              Retry Node
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="flex-1"
            >
              Dismiss
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}