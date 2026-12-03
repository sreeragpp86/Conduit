'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { ZoomIn, ZoomOut, Maximize2, Grid, Magnet, Map as MapIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CanvasToolbar() {
  const {
    reactFlowWrapper,
    showMiniMap,
    showGrid,
    snapToGrid,
    toggleMiniMap,
    toggleGrid,
    toggleSnapToGrid,
  } = useWorkflowStore();

  const zoomIn = () => reactFlowWrapper?.zoomIn();
  const zoomOut = () => reactFlowWrapper?.zoomOut();
  const fitView = () => reactFlowWrapper?.fitView({ padding: 0.25 });

  return (
    <div className={cn(
      'absolute bottom-4 right-4 z-[100] flex flex-col gap-1',
      'bg-[var(--color-bg-elevated)]/95 backdrop-blur-xl',
      'rounded-xl border border-[var(--color-border)] p-1.5',
      'shadow-xl shadow-black/40'
    )}>
      <Tooltip content="Zoom in" side="left" delay={200}>
        <Button variant="ghost" size="icon" onClick={zoomIn} aria-label="Zoom in">
          <ZoomIn size={15} />
        </Button>
      </Tooltip>

      <Tooltip content="Zoom out" side="left" delay={200}>
        <Button variant="ghost" size="icon" onClick={zoomOut} aria-label="Zoom out">
          <ZoomOut size={15} />
        </Button>
      </Tooltip>

      <Tooltip content="Fit view" side="left" delay={200}>
        <Button variant="ghost" size="icon" onClick={fitView} aria-label="Fit view">
          <Maximize2 size={15} />
        </Button>
      </Tooltip>

      <div className="w-6 h-px bg-[var(--color-border)] mx-auto my-0.5" />

      <Tooltip content={showMiniMap ? 'Hide mini-map' : 'Show mini-map'} side="left" delay={200}>
        <Button
          variant="ghost"
          size="icon"
          className={cn(showMiniMap && 'bg-white/10 [data-theme=light]:bg-gray-100 text-[var(--color-fg)]')}
          onClick={toggleMiniMap}
          aria-label={showMiniMap ? 'Hide mini-map' : 'Show mini-map'}
          aria-pressed={showMiniMap}
        >
          <MapIcon size={15} />
        </Button>
      </Tooltip>

      <Tooltip content={showGrid ? 'Hide grid' : 'Show grid'} side="left" delay={200}>
        <Button
          variant="ghost"
          size="icon"
          className={cn(showGrid && 'bg-white/10 [data-theme=light]:bg-gray-100 text-[var(--color-fg)]')}
          onClick={toggleGrid}
          aria-label={showGrid ? 'Hide grid' : 'Show grid'}
          aria-pressed={showGrid}
        >
          <Grid size={15} />
        </Button>
      </Tooltip>

      <Tooltip content={snapToGrid ? 'Disable snap to grid' : 'Enable snap to grid'} side="left" delay={200}>
        <Button
          variant="ghost"
          size="icon"
          className={cn(snapToGrid && 'bg-violet-500/20 text-violet-400')}
          onClick={toggleSnapToGrid}
          aria-label={snapToGrid ? 'Disable snap to grid' : 'Enable snap to grid'}
          aria-pressed={snapToGrid}
        >
          <Magnet size={15} />
        </Button>
      </Tooltip>
    </div>
  );
}