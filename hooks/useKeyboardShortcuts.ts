'use client';

import { useEffect, useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface Shortcut {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  action: () => void;
  description: string;
  category: string;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      for (const shortcut of shortcuts) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = (shortcut.ctrlKey ?? false) === (event.ctrlKey || event.metaKey);
        const shiftMatches = (shortcut.shiftKey ?? false) === event.shiftKey;
        const altMatches = (shortcut.altKey ?? false) === event.altKey;

        if (keyMatches && ctrlMatches && shiftMatches && altMatches) {
          event.preventDefault();
          shortcut.action();
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}

export function getDefaultShortcuts(
  executeDAG: () => void,
  addPromptNode: () => void,
  addLlmNode: () => void,
  addOutputNode: () => void,
  setSidebarOpen: (open: boolean) => void,
  sidebarOpen: boolean,
  setSidebarCollapsed: (collapsed: boolean) => void,
  sidebarCollapsed: boolean,
  setShowApiKeys: (show: boolean) => void,
  setSelectedNodeId: (id: string | null) => void,
  resetWorkflow: () => void
): Shortcut[] {
  return [
    // Execution
    {
      key: 'Enter',
      metaKey: true,
      action: executeDAG,
      description: 'Execute workflow',
      category: 'Execution',
    },
    {
      key: 'Enter',
      ctrlKey: true,
      action: executeDAG,
      description: 'Execute workflow (Ctrl+Enter)',
      category: 'Execution',
    },

    // Node creation
    {
      key: 'p',
      metaKey: true,
      action: addPromptNode,
      description: 'Add prompt node',
      category: 'Nodes',
    },
    {
      key: 'l',
      metaKey: true,
      action: addLlmNode,
      description: 'Add LLM node',
      category: 'Nodes',
    },
    {
      key: 'o',
      metaKey: true,
      action: addOutputNode,
      description: 'Add output node',
      category: 'Nodes',
    },

    // Sidebar
    {
      key: 'b',
      metaKey: true,
      action: () => setSidebarOpen(!sidebarOpen),
      description: 'Toggle sidebar',
      category: 'UI',
    },
    {
      key: 'b',
      metaKey: true,
      shiftKey: true,
      action: () => setSidebarCollapsed(!sidebarCollapsed),
      description: 'Collapse/expand sidebar',
      category: 'UI',
    },

    // Settings
    {
      key: ',',
      metaKey: true,
      action: () => setShowApiKeys(true),
      description: 'Open settings (API keys)',
      category: 'UI',
    },

    // Workflow
    {
      key: 'n',
      metaKey: true,
      action: resetWorkflow,
      description: 'New workflow',
      category: 'Workflow',
    },
    {
      key: 'Escape',
      action: () => setSelectedNodeId(null),
      description: 'Close modals / deselect node',
      category: 'Navigation',
    },
  ];
}

export function formatShortcut(shortcut: Shortcut): string {
  const parts: string[] = [];
  if (shortcut.metaKey) parts.push('⌘');
  if (shortcut.ctrlKey && !shortcut.metaKey) parts.push('Ctrl');
  if (shortcut.shiftKey) parts.push('Shift');
  if (shortcut.altKey) parts.push('Alt');
  parts.push(shortcut.key.toUpperCase());
  return parts.join(' + ');
}