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
    style: { stroke: '#52525B', strokeWidth: 2 },
  },
  {
    id: 'e-llm-output',
    source: 'llm-1',
    target: 'output-1',
    type: 'smoothstep',
    animated: false,
    style: { stroke: '#52525B', strokeWidth: 2 },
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
          style: { stroke: '#52525B', strokeWidth: 2 },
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
          stroke: animated ? '#10B981' : '#52525B',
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
        style: { ...e.style, stroke: '#52525B' },
      })),
      isExecuting: false,
    })),

  setApiKeys: (keys) => set({ apiKeys: keys }),

  executeDAG: async () => {
    const state = useWorkflowStore.getState();
    const { nodes, edges, apiKeys, setIsExecuting, setNodeStatus, setNodeOutput, setEdgesAnimated, resetNodeStatuses } = state;

    if (nodes.length === 0) return;

    setIsExecuting(true);
    setEdgesAnimated(true);
    resetNodeStatuses();

    // Build adjacency list for topological sort
    const adj = new Map<string, string[]>();
    const inDegree = new Map<string, number>();
    nodes.forEach((n) => {
      adj.set(n.id, []);
      inDegree.set(n.id, 0);
    });
    edges.forEach((e) => {
      adj.get(e.source)?.push(e.target);
      inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
    });

    // Kahn's algorithm for topological sort
    const queue = Array.from(inDegree.entries())
      .filter(([, deg]) => deg === 0)
      .map(([id]) => id);

    const sorted: string[] = [];
    while (queue.length) {
      const id = queue.shift()!;
      sorted.push(id);
      adj.get(id)?.forEach((target) => {
        const deg = inDegree.get(target)! - 1;
        inDegree.set(target, deg);
        if (deg === 0) queue.push(target);
      });
    }

    if (sorted.length !== nodes.length) {
      console.error('Cycle detected in workflow');
      setIsExecuting(false);
      return;
    }

    const startTime = Date.now();
    let completed = 0;

    for (const nodeId of sorted) {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) continue;

      setNodeStatus(nodeId, 'RUNNING');
      state.setExecutionProgress({ currentNode: nodeId, completed, total: sorted.length, startTime });

      // Simulate execution with backend call
      try {
        let result = '';
        const durationStart = performance.now();

        if (node.type === 'promptNode') {
          const data = node.data as import('@/store/workflowStore').PromptNodeData;
          result = data.prompt || 'No prompt provided';
        } else if (node.type === 'llmNode') {
          const data = node.data as import('@/store/workflowStore').LlmNodeData;
          const promptInput = nodes.find((n) => edges.some((e) => e.target === nodeId && e.source === n.id));
          const inputText = promptInput ? (promptInput.data as import('@/store/workflowStore').PromptNodeData).prompt : '';

          // Call backend API
          const res = await fetch(`${BACKEND_URL}/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: data.model,
              system_instruction: data.systemInstruction,
              prompt: inputText,
              api_keys: apiKeys,
            }),
          });

          if (!res.ok) throw new Error(`Backend error: ${res.statusText}`);
          const json = await res.json();
          result = json.output || '';
        } else if (node.type === 'outputNode') {
          const inputNode = nodes.find((n) => edges.some((e) => e.target === nodeId && e.source === n.id));
          result = inputNode ? (inputNode.data as any).output || '' : 'No input connected';
        }

        const duration = Math.round(performance.now() - durationStart);
        setNodeStatus(nodeId, 'COMPLETED', duration);
        if (node.type === 'outputNode') {
          setNodeOutput(nodeId, result);
        } else if (node.type === 'llmNode') {
          // Store output on llm node for downstream
          state.updateNodeData(nodeId, { output: result } as any);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        state.updateNodeData(nodeId, { error: errorMessage } as any);
        setNodeStatus(nodeId, 'ERROR');
        console.error(`Node ${nodeId} failed:`, err);
        // Stop execution on error
        break;
      }

      completed++;
      state.setExecutionProgress({ currentNode: nodeId, completed, total: sorted.length, startTime });
    }

    setIsExecuting(false);
    setEdgesAnimated(false);
    // Keep executionProgress for completion display - component will handle dismissal
  },
}));
