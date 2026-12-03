'use client';

import { memo, useState, useCallback } from 'react';
import { Position, NodeProps, Node } from '@xyflow/react';
import { OutputNodeData } from '@/store/workflowStore';
import { Terminal, Copy, Download, Maximize2, ChevronDown, ChevronUp } from 'lucide-react';
import { BaseNode, NodeHeader } from './BaseNode';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn } from '@/lib/utils';

type OutputFlowNode = Node<OutputNodeData, 'outputNode'>;

function OutputNodeComponent({ data, ...props }: NodeProps<OutputFlowNode>) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(data.output || '');
  }, [data.output]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([data.output || ''], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.label || 'output'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data.output, data.label]);

  const wordCount = data.output ? data.output.trim().split(/\s+/).length : 0;
  const charCount = data.output ? data.output.length : 0;
  const estimatedTokens = data.output ? Math.ceil(data.output.split(/\s+/).length * 1.3) : 0;

  const getStatusDisplay = () => {
    switch (data.status) {
      case 'RUNNING':
        return (
          <div className="flex flex-col items-center justify-center h-20 gap-2">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)] animate-pulse"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <p className="text-[11px] font-mono text-[var(--color-warning)]">Generating…</p>
          </div>
        );
      case 'COMPLETED':
        return (
          <div className={cn('font-mono leading-relaxed whitespace-pre-wrap', isExpanded ? 'max-h-96' : 'max-h-48')}>
            {showRaw ? (
              <pre className="text-[var(--color-fg)] text-xs overflow-x-auto">
                {data.output}
              </pre>
            ) : (
              <p className="text-[var(--color-fg)] text-xs">{data.output}</p>
            )}
          </div>
        );
      case 'ERROR':
        return (
          <div className="flex flex-col items-center justify-center h-20 gap-2 text-red-400/80">
            <p className="text-[11px] font-mono">Execution failed</p>
            <p className="text-[10px] text-red-400/50">Check console for details</p>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-20 gap-2">
            <p className="text-[11px] font-mono text-[var(--color-fg-subtle)]">Waiting for execution…</p>
          </div>
        );
    }
  };

  return (
    <BaseNode<OutputNodeData>
      {...props}
      data={data}
      nodeColor="var(--color-output)"
      statusColor="amber"
      sourcePosition={Position.Right}
      targetPosition={Position.Left}
      header={
        <NodeHeader
          icon={<Terminal size={14} />}
          iconBgColor="var(--color-output-light)"
          iconColor="var(--color-output)"
          label={data.label}
          typeLabel="output_renderer"
          status={data.status}
          duration_ms={data.duration_ms}
        />
      }
    >
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-[var(--color-fg-muted)] uppercase tracking-widest">
              Generated Output
            </span>
            <div className="flex items-center gap-1">
              {data.output && (
                <>
                  <Tooltip content="Copy output" side="top" delay={300}>
                    <Button variant="ghost" size="xs" onClick={handleCopy} aria-label="Copy output">
                      <Copy size={12} />
                    </Button>
                  </Tooltip>
                  <Tooltip content="Download output" side="top" delay={300}>
                    <Button variant="ghost" size="xs" onClick={handleDownload} aria-label="Download output">
                      <Download size={12} />
                    </Button>
                  </Tooltip>
                  <Tooltip content={isExpanded ? 'Collapse' : 'Expand'} side="top" delay={300}>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setIsExpanded(!isExpanded)}
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </Button>
                  </Tooltip>
                </>
              )}
            </div>
          </div>

          <div
            className={cn(
              'relative rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-2.5 overflow-y-auto nodrag nowheel transition-all duration-300',
              isExpanded ? 'min-h-[300px] max-h-[400px]' : 'min-h-[100px] max-h-[200px]'
            )}
          >
            {getStatusDisplay()}
          </div>

          {/* Raw/Formatted toggle */}
          {data.output && data.status === 'COMPLETED' && (
            <div className="flex items-center gap-2 pt-2">
              <Tooltip content={showRaw ? 'Switch to formatted view' : 'Switch to raw text'} side="top" delay={200}>
                <Button
                  variant={showRaw ? 'secondary' : 'ghost'}
                  size="xs"
                  onClick={() => setShowRaw(!showRaw)}
                  className="text-[10px] font-mono"
                >
                  {showRaw ? 'Formatted' : 'Raw'}
                </Button>
              </Tooltip>
              <span className="text-[10px] font-mono text-[var(--color-fg-subtle)]">
                {showRaw ? 'Showing raw text' : 'Showing formatted output'}
              </span>
            </div>
          )}
        </div>

        {/* Stats */}
        {data.output && (
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--color-border)] tabular-nums">
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[var(--color-output-light)] border border-[var(--color-output)]/20 text-[var(--color-output)] text-[10px] font-mono font-medium">
              ~{estimatedTokens} tok
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[var(--color-llm-light)] border border-[var(--color-llm)]/20 text-[var(--color-llm)] text-[10px] font-mono font-medium">
              {wordCount} words
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-[var(--color-bg-subtle)] border border-[var(--color-border)] text-[var(--color-fg-muted)] text-[10px] font-mono font-medium">
              {charCount} chars
            </span>
          </div>
        )}
      </div>
    </BaseNode>
  );
}

export const OutputNode = memo(OutputNodeComponent);