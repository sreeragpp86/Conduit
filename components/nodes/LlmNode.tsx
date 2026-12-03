'use client';

import { memo, useCallback } from 'react';
import { Position, NodeProps, Node } from '@xyflow/react';
import { LlmNodeData, useWorkflowStore } from '@/store/workflowStore';
import { Cpu, Sparkles, Copy } from 'lucide-react';
import { BaseNode, NodeHeader } from './BaseNode';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

type LlmFlowNode = Node<LlmNodeData, 'llmNode'>;

const MODELS = [
  { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', provider: 'Google' },
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', provider: 'Google' },
  { value: 'llama-3.3-70b', label: 'Llama 3.3 70B', provider: 'Meta' },
  { value: 'llama-3.1-405b', label: 'Llama 3.1 405B', provider: 'Meta' },
  { value: 'claude-sonnet-4', label: 'Claude Sonnet 4', provider: 'Anthropic' },
  { value: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI' },
];

function LlmNodeComponent({ id, data, ...props }: NodeProps<LlmFlowNode>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleModelChange = useCallback(
    (value: string) => {
      updateNodeData(id, { model: value } as Partial<LlmNodeData>);
    },
    [id, updateNodeData]
  );

  const handleInstructionChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeData(id, { systemInstruction: e.target.value } as Partial<LlmNodeData>);
    },
    [id, updateNodeData]
  );

  const currentModel = MODELS.find((m) => m.value === data.model);

  return (
    <BaseNode<LlmNodeData>
      {...props}
      data={data}
      nodeColor="var(--color-llm)"
      statusColor="amber"
      sourcePosition={Position.Right}
      targetPosition={Position.Left}
      header={
        <NodeHeader
          icon={<Cpu size={14} />}
          iconBgColor="var(--color-llm-light)"
          iconColor="var(--color-llm)"
          label={data.label}
          typeLabel="llm_inference"
          status={data.status}
          duration_ms={data.duration_ms}
        />
      }
    >
      <div className="space-y-3">
        {/* Model Selector */}
        <div>
          <label
            htmlFor={`llm-model-${id}`}
            className="text-[10px] font-mono text-[var(--color-fg-muted)] uppercase tracking-widest mb-1.5 block"
          >
            Model
          </label>
          <Select
            id={`llm-model-${id}`}
            value={data.model}
            onChange={(e) => handleModelChange(e.target.value)}
            options={MODELS.map((m) => ({ value: m.value, label: m.label }))}
            placeholder="Select model"
            className="nodrag w-full text-xs font-mono"
            aria-label="Select LLM model"
          />
        </div>

        {/* System Instruction */}
        <div>
          <label
            htmlFor={`llm-system-${id}`}
            className="text-[10px] font-mono text-[var(--color-fg-muted)] uppercase tracking-widest mb-1.5 block"
          >
            System Instruction
          </label>
          <Input
            id={`llm-system-${id}`}
            value={data.systemInstruction}
            onChange={handleInstructionChange}
            placeholder="You are a helpful assistant…"
            className="nodrag text-xs font-mono"
            aria-label="System instruction"
          />
        </div>

        {/* Model Info Badge */}
        {currentModel && (
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--color-llm-light)] border border-[var(--color-llm)]/20 text-[var(--color-llm)] text-[10px] font-mono font-medium">
              <Sparkles size={10} />
              {currentModel.label}
              <span className="opacity-70 ml-0.5">({currentModel.provider})</span>
            </span>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex items-center gap-2 pt-1 border-t border-[var(--color-border)]">
          <Tooltip content="Copy model name" side="top" delay={300}>
            <Button variant="ghost" size="xs" onClick={() => navigator.clipboard.writeText(data.model)} aria-label="Copy model name">
              <Copy size={12} />
            </Button>
          </Tooltip>
          <span className="text-[10px] font-mono text-[var(--color-fg-subtle)] flex-1 text-center">
            Max tokens: ~8192
          </span>
        </div>
      </div>
    </BaseNode>
  );
}

export const LlmNode = memo(LlmNodeComponent);