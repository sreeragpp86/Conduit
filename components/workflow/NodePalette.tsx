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
  },
  {
    type: 'llmNode' as const,
    label: 'LLM Agent',
    icon: Brain,
    description: 'Add an LLM processing node',
    shortcut: 'L',
  },
  {
    type: 'outputNode' as const,
    label: 'Output',
    icon: Terminal,
    description: 'Add an output display node',
    shortcut: 'O',
  },
];

export function NodePalette() {
  const { addNodeAtPosition } = useWorkflowStore();

  const handleAddNode = (type: 'promptNode' | 'llmNode' | 'outputNode') => {
    // Add node at center of viewport - store will handle position
    addNodeAtPosition(type, { x: 0, y: 0 });
  };

  return (
    <div className="space-y-3">
      {nodeTypes.map(({ type, label, icon: Icon, description, shortcut }) => (
        <Tooltip key={type} content={`${description} (${shortcut})`} side="right" delay={300}>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'w-full justify-start gap-3',
              'bg-white/5 [data-theme=light]:bg-white',
              'border-white/10 [data-theme=light]:border-gray-200',
              'text-white/80 [data-theme=light]:text-gray-700',
              'hover:bg-white/10 [data-theme=light]:hover:bg-gray-100',
              'hover:border-white/20 [data-theme=light]:hover:border-gray-300',
              'hover:text-white [data-theme=light]:hover:text-gray-900',
              'transition-all'
            )}
            onClick={() => handleAddNode(type)}
            aria-label={description}
          >
            <Icon size={16} className="flex-shrink-0 text-white/60 [data-theme=light]:text-gray-500" />
            <span className="font-mono text-sm truncate">{label}</span>
            <kbd className="ml-auto px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/10 [data-theme=light]:bg-gray-200 text-white/40 [data-theme=light]:text-gray-500">
              {shortcut}
            </kbd>
          </Button>
        </Tooltip>
      ))}

      <div className="pt-2 border-t border-white/10 [data-theme=light]:border-gray-200">
        <p className="text-xs font-mono text-white/30 [data-theme=light]:text-gray-400 mb-2">
          Drag to canvas or click to add
        </p>
      </div>
    </div>
  );
}