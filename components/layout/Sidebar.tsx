'use client';

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { NodePalette } from '@/components/workflow/NodePalette';
import { cn } from '@/lib/utils';
import { ChevronRight, ChevronLeft, Layers, GitBranch, AlignLeft, Cpu, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Node, Edge } from '@xyflow/react';
import { WorkflowNodeData } from '@/store/workflowStore';

export function SidebarContent() {
  const [activeTab, setActiveTab] = useState<'nodes' | 'workflow'>('nodes');
  const { nodes, edges } = useWorkflowStore();

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'nodes' | 'workflow')} className="w-full">
        <TabsList className="bg-transparent border-none p-0">
          <TabsTrigger
            value="nodes"
            className="flex-1 data-[state=active]:bg-white/5 [data-theme=light]:data-[state=active]:bg-gray-100"
          >
            <Layers size={14} className="mr-2" aria-hidden="true" />
            Nodes
          </TabsTrigger>
          <TabsTrigger
            value="workflow"
            className="flex-1 data-[state=active]:bg-white/5 [data-theme=light]:data-[state=active]:bg-gray-100"
          >
            <GitBranch size={14} className="mr-2" aria-hidden="true" />
            Workflow
          </TabsTrigger>
        </TabsList>

        <TabsContent value="nodes" className="flex-1 overflow-y-auto p-2 mt-2">
          <NodePalette />
        </TabsContent>

        <TabsContent value="workflow" className="flex-1 overflow-y-auto p-2 mt-2">
          <WorkflowTree nodes={nodes} edges={edges} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function WorkflowTree({ nodes, edges }: { nodes: Node<WorkflowNodeData>[]; edges: Edge[] }) {
  // Group nodes by type
  const nodesByType = nodes.reduce((acc, node) => {
    const type = node.type as string;
    if (!acc[type]) acc[type] = [];
    acc[type].push(node);
    return acc;
  }, {} as Record<string, Node<WorkflowNodeData>[]>);

  const typeLabels: Record<'promptNode' | 'llmNode' | 'outputNode', { label: string; icon: React.ReactNode }> = {
    promptNode: { label: 'Prompt Inputs', icon: <AlignLeft size={12} /> },
    llmNode: { label: 'LLM Agents', icon: <Cpu size={12} /> },
    outputNode: { label: 'Outputs', icon: <Terminal size={12} /> },
  };

  return (
    <div className="space-y-4">
      {Object.entries(nodesByType).map(([type, typeNodes]) => {
        const nodeType = type as keyof typeof typeLabels;
        const config = typeLabels[nodeType] || { label: type, icon: null };
        return (
          <div key={type} className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-white/50">
              {config.icon}
              {config.label} ({typeNodes.length})
            </h3>
            <ul className="space-y-1 pl-2 border-l border-white/5 ml-1">
              {typeNodes.map((node) => (
                <li key={node.id} className="relative">
                  <button
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    onClick={() => {
                      // TODO: Center on node
                    }}
                  >
                    <span className="truncate font-mono">{node.data.label}</span>
                    <StatusIndicator status={node.data.status} size="sm" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {nodes.length === 0 && (
        <p className="text-center text-white/30 text-sm py-8">No nodes in workflow</p>
      )}
    </div>
  );
}

function StatusIndicator({ status, size = 'md' }: { status: string; size?: 'sm' | 'md' }) {
  const colors = {
    IDLE: 'bg-white/30 [data-theme=light]:bg-gray-400',
    RUNNING: 'bg-amber-400 animate-pulse',
    COMPLETED: 'bg-emerald-400',
    ERROR: 'bg-red-400',
  };
  const sizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
  };

  return (
    <span
      className={cn(
        'rounded-full flex-shrink-0',
        sizes[size],
        colors[status as keyof typeof colors] || colors.IDLE
      )}
      aria-label={`Status: ${status}`}
    />
  );
}

// Need to import these icons
