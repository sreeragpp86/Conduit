'use client';

import { useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  MiniMap,
  NodeTypes,
  Panel,
  Node,
  ReactFlowInstance,
} from '@xyflow/react';
import { useWorkflowStore, WorkflowNodeData } from '@/store/workflowStore';
import { PromptNode } from '@/components/nodes/PromptNode';
import { LlmNode } from '@/components/nodes/LlmNode';
import { OutputNode } from '@/components/nodes/OutputNode';
import { StatusFooter } from '@/components/StatusFooter';
import { cn } from '@/lib/utils';
import { Edge } from '@xyflow/react';

// ⚠️ CRITICAL: Must be at module scope — never inside the component.
// Defining nodeTypes inside the component causes React Flow to re-render infinitely.
const nodeTypes: NodeTypes = {
  promptNode: PromptNode,
  llmNode: LlmNode,
  outputNode: OutputNode,
};

const nodeColor = (node: Node) => {
  switch (node.type) {
    case 'promptNode':
      return '#D9381E';
    case 'llmNode':
      return '#1D4ED8';
    case 'outputNode':
      return '#15803D';
    default:
      return '#73726C';
  }
};

interface WorkflowCanvasRef {
  zoomIn: () => void;
  zoomOut: () => void;
  fitView: (options?: { padding?: number }) => void;
}

export const WorkflowCanvas = forwardRef<WorkflowCanvasRef, {}>((_, ref) => {
  const reactFlowInstance = useRef<ReactFlowInstance<Node<WorkflowNodeData>, Edge> | null>(null);
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodesDelete,
    setSelectedNodeId,
    addNodeAtPosition,
    showMiniMap,
    showGrid,
    snapToGrid,
  } = useWorkflowStore();

  useImperativeHandle(ref, () => ({
    zoomIn: () => reactFlowInstance.current?.zoomIn(),
    zoomOut: () => reactFlowInstance.current?.zoomOut(),
    fitView: (options?: { padding?: number }) => reactFlowInstance.current?.fitView(options),
  }));

  const handleInit = (instance: ReactFlowInstance<Node<WorkflowNodeData>, Edge>) => {
    reactFlowInstance.current = instance;
    // Expose reactFlowInstance to store for CanvasToolbar
    useWorkflowStore.getState().setReactFlowWrapper?.(instance);
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as
        | 'promptNode'
        | 'llmNode'
        | 'outputNode'
        | '';
      if (!type || !reactFlowInstance.current) return;

      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNodeAtPosition(type, position);
    },
    [addNodeAtPosition]
  );

  return (
    // ⚠️ CRITICAL: Container must have explicit dimensions for React Flow to render
    <div
      className={cn("w-full h-full overflow-hidden bg-[var(--color-bg)] relative")}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow
        onInit={handleInit}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodesDelete={onNodesDelete}
        onNodeDoubleClick={(_event, node) => setSelectedNodeId(node.id)}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        snapToGrid={snapToGrid}
        snapGrid={[16, 16]}
        deleteKeyCode={['Backspace', 'Delete']}
        nodesFocusable={true}
        edgesFocusable={true}
        defaultEdgeOptions={{
          type: 'smoothstep',
          style: { stroke: '#8C8A82', strokeWidth: 2 },
        }}
        proOptions={{ hideAttribution: true }}
      >
        {showGrid && (
          <Background
            variant={BackgroundVariant.Lines}
            gap={24}
            lineWidth={1}
            color="var(--color-canvas-dot)"
          />
        )}

        {showMiniMap && (
          <MiniMap
            nodeColor={nodeColor}
            maskColor="rgba(120,118,110,0.12)"
            className="!bg-[var(--color-bg-elevated)] !border-[var(--color-border)] !rounded-xl !shadow-md overflow-hidden"
            position="bottom-left"
            pannable
            zoomable
          />
        )}

        {/* Live Node & Edge Telemetry Badge */}
        <Panel position="top-right">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] shadow-sm">
            <span className="text-[11px] font-mono tabular-nums text-[var(--color-fg-muted)]">
              {nodes.length} node{nodes.length !== 1 ? 's' : ''} · {edges.length} edge{edges.length !== 1 ? 's' : ''}
            </span>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
});

WorkflowCanvas.displayName = 'WorkflowCanvas';