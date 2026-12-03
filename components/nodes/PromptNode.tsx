'use client';

import { memo, useCallback } from 'react';
import { Position, NodeProps, Node } from '@xyflow/react';
import { PromptNodeData, useWorkflowStore } from '@/store/workflowStore';
import { AlignLeft, Copy, Maximize2 } from 'lucide-react';
import { BaseNode, NodeHeader } from './BaseNode';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

type PromptFlowNode = Node<PromptNodeData, 'promptNode'>;

function PromptNodeComponent({ id, data, ...props }: NodeProps<PromptFlowNode>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handlePromptChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeData(id, { prompt: e.target.value } as Partial<PromptNodeData>);
    },
    [id, updateNodeData]
  );

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(data.prompt);
  }, [data.prompt]);

  const handleExpand = useCallback(() => {
    console.log('Expand editor');
  }, []);

  return (
    <BaseNode<PromptNodeData>
      {...props}
      data={data}
      nodeColor="var(--color-prompt)"
      statusColor="amber"
      sourcePosition={Position.Right}
      targetPosition={Position.Left}
      header={
        <NodeHeader
          icon={<AlignLeft size={14} />}
          iconBgColor="var(--color-prompt-light)"
          iconColor="var(--color-prompt)"
          label={data.label}
          typeLabel="prompt_input"
          status={data.status}
          duration_ms={data.duration_ms}
        />
      }
    >
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor={`prompt-input-${id}`}
              className="text-[10px] font-mono text-[var(--color-fg-muted)] uppercase tracking-widest"
            >
              Prompt / Topic
            </label>
            <div className="flex items-center gap-1">
              <Tooltip content="Copy prompt" side="top" delay={300}>
                <Button variant="ghost" size="xs" onClick={handleCopy} aria-label="Copy prompt">
                  <Copy size={12} />
                </Button>
              </Tooltip>
              <Tooltip content="Expand editor" side="top" delay={300}>
                <Button variant="ghost" size="xs" onClick={handleExpand} aria-label="Expand editor">
                  <Maximize2 size={12} />
                </Button>
              </Tooltip>
            </div>
          </div>
          <Textarea
            id={`prompt-input-${id}`}
            value={data.prompt}
            onChange={handlePromptChange}
            rows={4}
            placeholder="Enter a topic or prompt variable…"
            className="nodrag resize-none text-xs font-mono"
            aria-label="Prompt input"
          />
        </div>

        {/* Character count */}
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[var(--color-fg-subtle)]">
          <span>{data.prompt.length} characters</span>
          <span>{data.prompt.split(/\s+/).filter(Boolean).length} words</span>
        </div>
      </div>
    </BaseNode>
  );
}

export const PromptNode = memo(PromptNodeComponent);