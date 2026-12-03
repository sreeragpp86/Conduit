'use client';

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { NodePalette } from '@/components/workflow/NodePalette';
import { WorkflowTree } from '@/components/WorkflowTree';
import { FileText, GitBranch, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SidebarContent({ isCollapsed = false }: { isCollapsed?: boolean }) {
  const [activeTab, setActiveTab] = useState<'nodes' | 'workflow'>('nodes');
  const { nodes, edges } = useWorkflowStore();

  return (
    <div className="h-full flex flex-col">
      {!isCollapsed && (
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'nodes' | 'workflow')} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2 mb-4 bg-[var(--color-bg-subtle)] rounded-lg p-1" aria-label="Sidebar tabs">
            <TabsTrigger value="nodes" className="flex items-center justify-center gap-1.5 px-2 py-1.5">
              <FileText size={14} />
              <span className="hidden lg:inline">Nodes</span>
            </TabsTrigger>
            <TabsTrigger value="workflow" className="flex items-center justify-center gap-1.5 px-2 py-1.5">
              <GitBranch size={14} />
              <span className="hidden lg:inline">Workflow</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="nodes" className="flex-1 overflow-hidden">
            <NodePalette />
          </TabsContent>

          <TabsContent value="workflow" className="flex-1 overflow-hidden">
            <WorkflowTree isCollapsed={isCollapsed} />
          </TabsContent>
        </Tabs>
      )}

      {isCollapsed && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white/30">
            <Zap size={24} className="mx-auto mb-2" />
            <p className="text-[10px] font-mono">Collapse to expand</p>
          </div>
        </div>
      )}
    </div>
  );
}