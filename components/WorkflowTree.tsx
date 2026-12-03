'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { ChevronRight, ChevronDown, Zap, Brain, FileOutput, GripVertical, MoreVertical, Settings, Trash2, Copy, AlertCircle, CheckCircle, Loader2, Link } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import { AnimatePresence, motion } from 'framer-motion';

interface WorkflowTreeProps {
  isCollapsed?: boolean;
}

export function WorkflowTree({ isCollapsed = false }: WorkflowTreeProps) {
  const { nodes, edges, setSelectedNodeId, onNodesDelete, updateNodeData } = useWorkflowStore();

  // Build adjacency list
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string>();

  nodes.forEach(node => {
    childrenMap.set(node.id, []);
  });

  edges.forEach(edge => {
    const children = childrenMap.get(edge.source) || [];
    children.push(edge.target);
    childrenMap.set(edge.source, children);
    parentMap.set(edge.target, edge.source);
  });

  // Find root nodes (nodes with no parents)
  const rootNodes = nodes.filter(node => !parentMap.has(node.id));

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'promptNode': return <Zap size={14} className="text-[var(--color-prompt)]" />;
      case 'llmNode': return <Brain size={14} className="text-[var(--color-llm)]" />;
      case 'outputNode': return <FileOutput size={14} className="text-[var(--color-output)]" />;
      default: return <Link size={14} className="text-[var(--color-fg-muted)]" />;
    }
  };

  const getNodeTypeLabel = (type: string) => {
    switch (type) {
      case 'promptNode': return 'Prompt';
      case 'llmNode': return 'LLM';
      case 'outputNode': return 'Output';
      default: return type;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle size={10} className="text-[var(--color-success)]" />;
      case 'RUNNING': return <Loader2 size={10} className="text-[var(--color-warning)] animate-spin" />;
      case 'ERROR': return <AlertCircle size={10} className="text-[var(--color-danger)]" />;
      default: return <span className="w-2 h-2 rounded-full border border-[var(--color-border-strong)]" />;
    }
  };

  const renderNodeTree = (nodeId: string, depth = 0) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const nodeType: string = node.type ?? 'unknown';
    const nodeLabel: string = node.data.label ?? 'Unnamed';
    const children = childrenMap.get(nodeId) || [];
    const hasChildren = children.length > 0;
    const status = (node.data as any).status || 'IDLE';
    const isExpanded = !isCollapsed;

    return (
      <div key={nodeId} className="relative">
        {/* Connection line from parent */}
        {depth > 0 && (
          <div className="absolute left-4 top-0 bottom-0 w-px bg-[var(--color-border)]" />
        )}

        {/* Node row */}
        <div className={cn(
          'flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors group',
          'hover:bg-[var(--color-bg-subtle)] cursor-pointer',
          depth > 0 && 'pl-8'
        )} onClick={() => setSelectedNodeId(nodeId)}>
          {/* Expand/collapse toggle */}
          {hasChildren && !isCollapsed && (
            <Tooltip content={isExpanded ? 'Collapse' : 'Expand'} side="right" delay={300}>
              <button
                onClick={(e) => { e.stopPropagation(); /* toggle expansion */ }}
                className="flex items-center justify-center w-5 h-5 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors"
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </button>
            </Tooltip>
          )}

          {/* Drag handle */}
          {!isCollapsed && (
            <Tooltip content="Drag to reorder" side="right" delay={300}>
              <GripVertical size={12} className="text-[var(--color-fg-subtle)] hover:text-[var(--color-fg-muted)] cursor-grab active:cursor-grabbing" />
            </Tooltip>
          )}

          {/* Node icon */}
          <div className="flex items-center justify-center w-6 h-6 rounded">
            {getNodeIcon(nodeType)}
          </div>

          {/* Node info */}
          {!isCollapsed && (
            <div className="flex-1 min-w-0 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[var(--color-fg)] truncate">{nodeLabel}</p>
                <p className="text-[10px] font-mono text-[var(--color-fg-muted)]">{getNodeTypeLabel(nodeType)}</p>
              </div>
              <div className="flex items-center gap-1">
                {getStatusIcon(status)}
              </div>
            </div>
          )}

          {/* Actions menu */}
          {!isCollapsed && (
            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Tooltip content="Settings" side="left" delay={300}>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  className="p-1 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg)] rounded transition-colors cursor-pointer"
                  aria-label="Settings"
                >
                  <Settings size={12} />
                </button>
              </Tooltip>
              <Tooltip content="Duplicate" side="left" delay={300}>
                <button
                  onClick={(e) => { e.stopPropagation(); /* duplicate */ }}
                  className="p-1 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg)] rounded transition-colors cursor-pointer"
                  aria-label="Duplicate"
                >
                  <Copy size={12} />
                </button>
              </Tooltip>
              <Tooltip content="Delete" side="left" delay={300}>
                <button
                  onClick={(e) => { e.stopPropagation(); onNodesDelete([node]); }}
                  className="p-1 text-[var(--color-fg-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-light)] rounded transition-colors cursor-pointer"
                  aria-label="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </Tooltip>
            </div>
          )}
        </div>

        {/* Children */}
        {hasChildren && isExpanded && !isCollapsed && (
          <div className="pl-2">
            {children.map(childId => renderNodeTree(childId, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (nodes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8">
        <Link size={32} className="text-[var(--color-fg-subtle)] mb-3 opacity-50" />
        <p className="text-sm text-[var(--color-fg-muted)] mb-1">No nodes in workflow</p>
        <p className="text-xs text-[var(--color-fg-subtle)]">Add nodes from the palette to get started</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-2 py-3">
      {rootNodes.map(node => renderNodeTree(node.id))}
    </div>
  );
}