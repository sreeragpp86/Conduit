/**
 * Shared type definitions for Conduit
 */

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeState {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initialize: () => void;
}

export type NodeStatus = 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR';

export interface PromptNodeData {
  label: string;
  prompt: string;
  status: NodeStatus;
  duration_ms?: number;
}

export interface LlmNodeData {
  label: string;
  model: string;
  systemInstruction: string;
  status: NodeStatus;
  duration_ms?: number;
  // Advanced settings
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
}

export interface OutputNodeData {
  label: string;
  output: string;
  status: NodeStatus;
  duration_ms?: number;
  // Advanced settings
  outputFormat?: 'text' | 'json' | 'markdown';
  autoCopy?: boolean;
}

export type WorkflowNodeData = PromptNodeData | LlmNodeData | OutputNodeData;

export interface ApiKeys {
  groq?: string;
  gemini?: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary';
}

export interface NodeTypeConfig {
  type: 'promptNode' | 'llmNode' | 'outputNode';
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
  colorLight: string;
}

export interface ExecutionProgress {
  currentNode: string | null;
  completed: number;
  total: number;
  startTime: number;
  isCancelling: boolean;
}

export interface BackendHealth {
  status: 'operational' | 'degraded' | 'offline';
  latency?: number;
  engine: string;
}

export interface SSEEvent {
  node_id?: string;
  status?: 'RUNNING' | 'COMPLETED';
  output?: string;
  duration_ms?: number;
  event?: 'PIPELINE_COMPLETE' | 'ERROR';
  message?: string;
}

export interface DAGPayload {
  nodes: FlowNode[];
  edges: FlowEdge[];
  api_keys: ApiKeys;
}

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  style?: Record<string, unknown>;
}

// UI Component Props
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapseChange?: (collapsed: boolean) => void;
}

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  side?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export interface StatusBadgeProps {
  status: NodeStatus;
  durationMs?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
}