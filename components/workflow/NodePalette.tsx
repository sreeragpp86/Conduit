'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { FileText, Brain, Terminal, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const nodeTypes = [
  {
    type: 'promptNode' as const,
    label: 'Prompt Input',
    icon: FileText,
    description: 'Add a prompt input node',
    shortcut: 'P',
    signalColor: 'var(--color-prompt)',
  },
  {
    type: 'llmNode' as const,
    label: 'LLM Agent',
    icon: Brain,
    description: 'Add an LLM processing node',
    shortcut: 'L',
    signalColor: 'var(--color-llm)',
  },
  {
    type: 'outputNode' as const,
    label: 'Output',
    icon: Terminal,
    description: 'Add an output display node',
    shortcut: 'O',
    signalColor: 'var(--color-output)',
  },
];

export function NodePalette() {
  const { addNodeAtPosition } = useWorkflowStore();

  const handleAddNode = (type: 'promptNode' | 'llmNode' | 'outputNode') => {
    // Add node at center of viewport - store will handle position
    addNodeAtPosition(type, { x: 0, y: 0 });
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    type: 'promptNode' | 'llmNode' | 'outputNode'
  ) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex flex-col gap-2">
      {nodeTypes.map(({ type, label, icon: Icon, description, shortcut, signalColor }) => (
        <Tooltip
          key={type}
          content={`${label} — ${description} (${shortcut})`}
          side="right"
          delay={200}
          className="w-full"
        >
          <Button
            variant="secondary"
            size="sm"
            draggable
            onDragStart={(e) => handleDragStart(e, type)}
            style={{ borderLeftColor: signalColor, borderLeftWidth: '3px' }}
            className={cn(
              'w-full justify-start px-3 py-2.5 h-auto rounded-lg',
              'bg-[var(--color-bg)] border border-[var(--color-border)]',
              'text-[var(--color-fg)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-elevated)]',
              'cursor-grab active:cursor-grabbing transition-[border-color,background-color,transform] duration-150'
            )}
            onClick={() => handleAddNode(type)}
            aria-label={description}
          >
            <div className="flex items-center gap-2.5 w-full min-w-0">
              <Icon size={15} style={{ color: signalColor }} className="flex-shrink-0" />
              <span className="font-medium text-xs truncate flex-1 text-left">{label}</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-[var(--color-fg-muted)]">
                {shortcut}
              </kbd>
            </div>
          </Button>
        </Tooltip>
      ))}

      <div className="pt-2.5 mt-1 border-t border-[var(--color-border)]">
        <p className="text-[11px] font-mono text-[var(--color-fg-subtle)]">
          Drag to canvas or click to add
        </p>
      </div>
    </div>
  );
}