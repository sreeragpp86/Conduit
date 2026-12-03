'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { ReactFlow, MiniMap, Controls, Background, BackgroundVariant } from '@xyflow/react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { ZoomIn, ZoomOut, Maximize2, Grid, Minimize2, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CanvasToolbar() {
  const { nodes, edges } = useWorkflowStore();
  const reactFlowWrapper = useWorkflowStore.getState().reactFlowWrapper;

  const zoomIn = () => reactFlowWrapper?.zoomIn();
  const zoomOut = () => reactFlowWrapper?.zoomOut();
  const fitView = () => reactFlowWrapper?.fitView({ padding: 0.2 });

  return (
    <div className={cn(
      'fixed bottom-4 right-4 z-[100] flex flex-col gap-1.5',
      'bg-white/5 [data-theme=light]:bg-white/80 backdrop-blur-xl',
      'rounded-xl border border-white/10 [data-theme=light]:border-gray-200 p-2',
      'shadow-lg shadow-black/50'
    )}>
      <Tooltip content="Zoom in" side="left" delay={300}>
        <Button variant="ghost" size="sm" onClick={zoomIn} aria-label="Zoom in">
          <ZoomIn size={16} />
        </Button>
      </Tooltip>

      <Tooltip content="Zoom out" side="left" delay={300}>
        <Button variant="ghost" size="sm" onClick={zoomOut} aria-label="Zoom out">
          <ZoomOut size={16} />
        </Button>
      </Tooltip>

      <Tooltip content="Fit view" side="left" delay={300}>
        <Button variant="ghost" size="sm" onClick={fitView} aria-label="Fit view">
          <Maximize2 size={16} />
        </Button>
      </Tooltip>

      <div className="w-6 h-px bg-white/10 [data-theme=light]:bg-gray-200 mx-0.5 my-0.5" />

      <Tooltip content="Toggle mini-map" side="left" delay={300}>
        <Button variant="ghost" size="sm" aria-label="Toggle mini-map">
          <Layers size={16} />
        </Button>
      </Tooltip>

      <Tooltip content="Toggle grid" side="left" delay={300}>
        <Button variant="ghost" size="sm" aria-label="Toggle grid">
          <Grid size={16} />
        </Button>
      </Tooltip>

      <Tooltip content="Snap to grid" side="left" delay={300}>
        <Button variant="ghost" size="sm" aria-label="Snap to grid">
          <Minimize2 size={16} />
        </Button>
      </Tooltip>
    </div>
  );
}