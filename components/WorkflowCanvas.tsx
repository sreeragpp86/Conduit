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
      return '#7C3AED';
    case 'llmNode':
      return '#2563EB';
    case 'outputNode':
      return '#059669';
    default:
      return '#52525B';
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
          style: { stroke: '#52525B', strokeWidth: 2 },
        }}
        proOptions={{ hideAttribution: true }}
      >
        {showGrid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#27272A"
          />
        )}

        {showMiniMap && (
          <MiniMap
            nodeColor={nodeColor}
            maskColor="rgba(9,9,11,0.85)"
            className="!bg-[var(--color-bg-elevated)] !border-[var(--color-border)] !rounded-xl !shadow-xl overflow-hidden"
            position="bottom-left"
            pannable
            zoomable
          />
        )}

        {/* Live Node & Edge Telemetry Badge */}
        <Panel position="top-right">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--color-bg-elevated)]/80 border border-[var(--color-border)] backdrop-blur-md">
            <span className="text-[10px] font-mono text-[var(--color-fg-subtle)]">
              {nodes.length} node{nodes.length !== 1 ? 's' : ''} · {edges.length} edge{edges.length !== 1 ? 's' : ''}
            </span>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
});

WorkflowCanvas.displayName = 'WorkflowCanvas';