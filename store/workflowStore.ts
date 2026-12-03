import { create } from 'zustand';
import {
  Node,
  Edge,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  Connection,
  ReactFlowInstance,
} from '@xyflow/react';

export type NodeStatus = 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR';

export interface PromptNodeData extends Record<string, unknown> {
  label: string;
  prompt: string;
  status: NodeStatus;
  duration_ms?: number;
  error?: string;
}

export interface LlmNodeData extends Record<string, unknown> {
  label: string;
  model: string;
  systemInstruction: string;
  status: NodeStatus;
  duration_ms?: number;
  error?: string;
}

export interface OutputNodeData extends Record<string, unknown> {
  label: string;
  output: string;
  status: NodeStatus;
  duration_ms?: number;
  error?: string;
}

export type WorkflowNodeData = PromptNodeData | LlmNodeData | OutputNodeData;

export interface ApiKeys {
  groq?: string;
  gemini?: string;
}

const BACKEND_URL = 'http://localhost:8000';

const defaultNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'prompt-1',
    type: 'promptNode',
    position: { x: 80, y: 220 },
    data: {
      label: 'Prompt Input',
      prompt: 'Explain the concept of Large Language Models in simple terms.',
      status: 'IDLE',
    } as PromptNodeData,
  },
  {
    id: 'llm-1',
    type: 'llmNode',
    position: { x: 480, y: 180 },
    data: {
      label: 'LLM Agent',
      model: 'gemini-2.5-flash',
      systemInstruction: 'You are a concise technical writer. Provide clear, accurate explanations.',
      status: 'IDLE',
    } as LlmNodeData,
  },
  {
    id: 'output-1',
    type: 'outputNode',
    position: { x: 880, y: 220 },
    data: {
      label: 'Output',
      output: '',
      status: 'IDLE',
    } as OutputNodeData,
  },
];

const defaultEdges: Edge[] = [
  {
    id: 'e-prompt-llm',
    source: 'prompt-1',
    target: 'llm-1',
    type: 'smoothstep',
    animated: false,
    style: { stroke: '#8C8A82', strokeWidth: 2 },
  },
  {
    id: 'e-llm-output',
    source: 'llm-1',
    target: 'output-1',
    type: 'smoothstep',
    animated: false,
    style: { stroke: '#8C8A82', strokeWidth: 2 },
  },
];

let nodeCounter = 3;

interface ExecutionProgress {
  currentNode: string | null;
  completed: number;
  total: number;
  startTime: number;
}

interface WorkflowState {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  isExecuting: boolean;
  apiKeys: ApiKeys;
  // React Flow wrapper for toolbar
  reactFlowWrapper: ReactFlowInstance<Node<WorkflowNodeData>, Edge> | null;
  setReactFlowWrapper: (wrapper: ReactFlowInstance<Node<WorkflowNodeData>, Edge> | null) => void;
  // Sidebar state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  // Execution progress
  executionProgress: ExecutionProgress | null;
  setExecutionProgress: (progress: ExecutionProgress | null) => void;
  // Node settings modal
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  // Canvas view toggles
  showMiniMap: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  toggleMiniMap: () => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  // onNodesChange etc.
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  onNodesDelete: (deleted: Node[]) => void;
  addPromptNode: () => void;
  addLlmNode: () => void;
  addOutputNode: () => void;
  addNodeAtPosition: (type: 'promptNode' | 'llmNode' | 'outputNode', position: { x: number; y: number }) => void;
  setNodeStatus: (id: string, status: NodeStatus, duration_ms?: number) => void;
  setNodeOutput: (id: string, output: string) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  setEdgesAnimated: (animated: boolean) => void;
  setIsExecuting: (v: boolean) => void;
  resetNodeStatuses: () => void;
  resetWorkflow: () => void;
  setApiKeys: (keys: ApiKeys) => void;
  executeDAG: () => Promise<void>;
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  nodes: defaultNodes,
  edges: defaultEdges,
  isExecuting: false,
  apiKeys: {},
  // React Flow wrapper for toolbar
  reactFlowWrapper: null,
  setReactFlowWrapper: (wrapper) => set({ reactFlowWrapper: wrapper }),
  // Sidebar state
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  // Execution progress
  executionProgress: null,
  setExecutionProgress: (progress) => set({ executionProgress: progress }),
  // Node settings modal
  selectedNodeId: null,
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  // Canvas view toggles
  showMiniMap: true,
  showGrid: true,
  snapToGrid: false,
  toggleMiniMap: () => set((s) => ({ showMiniMap: !s.showMiniMap })),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),

  onNodesChange: (changes) =>
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes) as Node<WorkflowNodeData>[],
    })),

  onEdgesChange: (changes) =>
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    })),

  onConnect: (connection) =>
    set((state) => ({
      edges: addEdge(
        {
          ...connection,
          type: 'smoothstep',
          animated: false,
          style: { stroke: '#8C8A82', strokeWidth: 2 },
        },
        state.edges
      ),
    })),

  onNodesDelete: (deleted) =>
    set((state) => {
      const deletedIds = new Set(deleted.map((d) => d.id));
      return {
        edges: state.edges.filter(
          (edge) => !deletedIds.has(edge.source) && !deletedIds.has(edge.target)
        ),
      };
    }),

  addPromptNode: () =>
    set((state) => {
      const id = `prompt-${++nodeCounter}`;
      return {
        nodes: [
          ...state.nodes,
          {
            id,
            type: 'promptNode',
            position: { x: Math.random() * 300 + 100, y: Math.random() * 250 + 100 },
            data: { label: 'Prompt Input', prompt: '', status: 'IDLE' } as PromptNodeData,
          },
        ],
      };
    }),

  addLlmNode: () =>
    set((state) => {
      const id = `llm-${++nodeCounter}`;
      return {
        nodes: [
          ...state.nodes,
          {
            id,
            type: 'llmNode',
            position: { x: Math.random() * 300 + 350, y: Math.random() * 250 + 100 },
            data: {
              label: 'LLM Agent',
              model: 'gemini-2.5-flash',
              systemInstruction: '',
              status: 'IDLE',
            } as LlmNodeData,
          },
        ],
      };
    }),

  addOutputNode: () =>
    set((state) => {
      const id = `output-${++nodeCounter}`;
      return {
        nodes: [
          ...state.nodes,
          {
            id,
            type: 'outputNode',
            position: { x: Math.random() * 300 + 600, y: Math.random() * 250 + 100 },
            data: { label: 'Output', output: '', status: 'IDLE' } as OutputNodeData,
          },
        ],
      };
    }),

  addNodeAtPosition: (type, position) =>
    set((state) => {
      const nodeTypeMap = {
        promptNode: { prefix: 'prompt', label: 'Prompt Input', xOffset: 100 },
        llmNode: { prefix: 'llm', label: 'LLM Agent', xOffset: 350 },
        outputNode: { prefix: 'output', label: 'Output', xOffset: 600 },
      };
      const config = nodeTypeMap[type];
      const id = `${config.prefix}-${++nodeCounter}`;
      const newNode = {
        id,
        type,
        position: { x: position.x ?? Math.random() * 300 + config.xOffset, y: position.y ?? Math.random() * 250 + 100 },
        data: {
          label: config.label,
          prompt: '',
          status: 'IDLE',
          model: 'gemini-2.5-flash',
          systemInstruction: '',
          output: '',
        } as WorkflowNodeData,
      };
      return {
        nodes: [...state.nodes, newNode as Node<WorkflowNodeData>],
      };
    }),

  setNodeStatus: (id, status, duration_ms) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              data: {
                ...n.data,
                status,
                ...(duration_ms !== undefined ? { duration_ms } : {}),
              },
            }
          : n
      ),
    })),

  setNodeOutput: (id, output) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, output } } : n
      ),
    })),

  updateNodeData: (id, data) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    })),

  setEdgesAnimated: (animated) =>
    set((state) => ({
      edges: state.edges.map((e) => ({
        ...e,
        animated,
        style: {
          ...e.style,
          stroke: animated ? '#D9381E' : '#8C8A82',
          strokeWidth: animated ? 2.5 : 2,
        },
      })),
    })),

  setIsExecuting: (v) => set({ isExecuting: v }),

  resetNodeStatuses: () =>
    set((state) => ({
      nodes: state.nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          status: 'IDLE' as NodeStatus,
          duration_ms: undefined,
          ...(n.type === 'outputNode' ? { output: '' } : {}),
        },
      })),
    })),

  resetWorkflow: () =>
    set((state) => ({
      nodes: state.nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          status: 'IDLE' as NodeStatus,
          duration_ms: undefined,
          ...(n.type === 'outputNode' ? { output: '' } : {}),
        },
      })),
      edges: state.edges.map((e) => ({
        ...e,
        animated: false,
        style: { ...e.style, stroke: '#8C8A82', strokeWidth: 2 },
      })),
      isExecuting: false,
    })),

  setApiKeys: (keys) => set({ apiKeys: keys }),

  executeDAG: async () => {
    const state = useWorkflowStore.getState();
    const {
      nodes,
      edges,
      apiKeys,
      isExecuting,
      setIsExecuting,
      setNodeStatus,
      setNodeOutput,
      setEdgesAnimated,
      resetNodeStatuses,
      setExecutionProgress,
      updateNodeData,
    } = state;

    if (nodes.length === 0 || isExecuting) return;

    setIsExecuting(true);
    setEdgesAnimated(true);
    resetNodeStatuses();

    const startTime = Date.now();
    const total = nodes.length;
    let completed = 0;
    setExecutionProgress({ currentNode: null, completed: 0, total, startTime });

    let activeKeys = { ...apiKeys };
    try {
      const stored = localStorage.getItem('conduit_api_keys');
      if (stored) {
        activeKeys = { ...activeKeys, ...JSON.parse(stored) };
      }
    } catch {
      // ignore localStorage errors
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodes: nodes.map((n) => ({ id: n.id, type: n.type, data: n.data })),
          edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
          api_keys: activeKeys,
        }),
      });

      if (!res.ok) {
        let msg = res.statusText || `Server error (${res.status})`;
        try {
          const body = await res.json();
          msg = body?.detail ?? body?.message ?? msg;
        } catch {
          // ignore parse error
        }
        throw new Error(msg);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No response body — cannot read SSE stream.');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          const line = frame.trim();
          if (!line.startsWith('data:')) continue;

          const jsonStr = line.slice('data:'.length).trim();
          if (!jsonStr) continue;

          let evt: {
            event?: string;
            message?: string;
            node_id?: string;
            status?: NodeStatus;
            output?: string;
            duration_ms?: number;
          };
          try {
            evt = JSON.parse(jsonStr);
          } catch {
            console.warn('[Conduit] Failed to parse SSE frame:', jsonStr);
            continue;
          }

          if (evt.event === 'ERROR') {
            throw new Error(evt.message || 'Pipeline execution failed');
          }
          if (evt.event === 'PIPELINE_COMPLETE') {
            break;
          }

          if (evt.node_id) {
            if (evt.status === 'RUNNING') {
              setNodeStatus(evt.node_id, 'RUNNING');
              setExecutionProgress({ currentNode: evt.node_id, completed, total, startTime });
            } else if (evt.status === 'COMPLETED') {
              setNodeStatus(evt.node_id, 'COMPLETED', evt.duration_ms);
              if (evt.output !== undefined) {
                setNodeOutput(evt.node_id, evt.output);
              }
              completed++;
              setExecutionProgress({ currentNode: evt.node_id, completed, total, startTime });
            } else if (evt.status === 'ERROR') {
              updateNodeData(evt.node_id, { error: evt.message || 'Node execution failed' });
              setNodeStatus(evt.node_id, 'ERROR');
            }
          }
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      const targetNode =
        useWorkflowStore.getState().nodes.find((n) => n.data.status === 'RUNNING') ??
        useWorkflowStore.getState().nodes[0];
      if (targetNode) {
        updateNodeData(targetNode.id, { error: errorMessage });
        setNodeStatus(targetNode.id, 'ERROR');
      }
      setExecutionProgress(null);
      console.error('Workflow execution failed:', err);
    } finally {
      setIsExecuting(false);
      setEdgesAnimated(false);
    }
  },
}));
