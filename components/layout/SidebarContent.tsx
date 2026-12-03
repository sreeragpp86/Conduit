'use client';

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { NodePalette } from '@/components/workflow/NodePalette';
import { WorkflowTree } from '@/components/WorkflowTree';
import { FileText, GitBranch, Brain, Terminal } from 'lucide-react';

export function SidebarContent({ isCollapsed = false }: { isCollapsed?: boolean }) {
  const [activeTab, setActiveTab] = useState<'nodes' | 'workflow'>('nodes');
  const { addPromptNode, addLlmNode, addOutputNode } = useWorkflowStore();

  return (
    <div className="h-full flex flex-col">
      {!isCollapsed && (
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'nodes' | 'workflow')} className="flex-1 flex flex-col min-h-0">
          <TabsList className="grid w-full grid-cols-2 mb-3" aria-label="Sidebar tabs">
            <Tooltip content="Node palette" side="bottom" delay={250} className="w-full">
              <TabsTrigger value="nodes" className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5">
                <FileText size={13} />
                <span>Nodes</span>
              </TabsTrigger>
            </Tooltip>
            <Tooltip content="Workflow tree" side="bottom" delay={250} className="w-full">
              <TabsTrigger value="workflow" className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5">
                <GitBranch size={13} />
                <span>Workflow</span>
              </TabsTrigger>
            </Tooltip>
          </TabsList>

          <TabsContent value="nodes" className="flex-1 min-h-0 overflow-y-auto mt-0">
            <NodePalette />
          </TabsContent>

          <TabsContent value="workflow" className="flex-1 min-h-0 overflow-y-auto mt-0">
            <WorkflowTree isCollapsed={isCollapsed} />
          </TabsContent>
        </Tabs>
      )}

      {isCollapsed && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <Tooltip content="Add Prompt Input (P)" side="right" delay={200}>
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10"
              onClick={addPromptNode}
              aria-label="Add Prompt Input"
            >
              <FileText size={16} className="text-[var(--color-prompt)]" />
            </Button>
          </Tooltip>
          <Tooltip content="Add LLM Agent (L)" side="right" delay={200}>
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10"
              onClick={addLlmNode}
              aria-label="Add LLM Agent"
            >
              <Brain size={16} className="text-[var(--color-llm)]" />
            </Button>
          </Tooltip>
          <Tooltip content="Add Output (O)" side="right" delay={200}>
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10"
              onClick={addOutputNode}
              aria-label="Add Output"
            >
              <Terminal size={16} className="text-[var(--color-output)]" />
            </Button>
          </Tooltip>
        </div>
      )}
    </div>
  );
}