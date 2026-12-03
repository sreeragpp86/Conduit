'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { Sidebar } from '@/components/ui/Sidebar';
import { TopBar } from './TopBar';
import { CanvasToolbar } from './CanvasToolbar';
import { StatusFooter } from '@/components/StatusFooter';
import { WorkflowCanvas } from '@/components/WorkflowCanvas';
import { ExecutionProgress } from '@/components/ExecutionProgress';
import { ErrorToast } from '@/components/ErrorToast';
import { NodeSettingsModal } from '@/components/NodeSettingsModal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { KeyboardShortcutsHelp } from '@/components/KeyboardShortcutsHelp';
import { SidebarContent } from './SidebarContent';
import { useKeyboardShortcuts, getDefaultShortcuts, Shortcut } from '@/hooks/useKeyboardShortcuts';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function AppShell() {
  const {
    sidebarOpen,
    sidebarCollapsed,
    executeDAG,
    addPromptNode,
    addLlmNode,
    addOutputNode,
    setSidebarOpen,
    setSidebarCollapsed,
    resetWorkflow,
    setSelectedNodeId,
  } = useWorkflowStore();
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Get default shortcuts
  const shortcuts = getDefaultShortcuts(
    executeDAG,
    addPromptNode,
    addLlmNode,
    addOutputNode,
    setSidebarOpen,
    sidebarOpen,
    setSidebarCollapsed,
    sidebarCollapsed,
    // setShowApiKeys - will be handled by TopBar
    () => {},
    setSelectedNodeId,
    resetWorkflow
  );

  // Register keyboard shortcuts
  useKeyboardShortcuts([
    ...shortcuts,
    {
      key: '?',
      shiftKey: true,
      action: () => setShowShortcuts(true),
      description: 'Show keyboard shortcuts',
      category: 'Help',
    },
    {
      key: '/',
      metaKey: true,
      action: () => setShowShortcuts(true),
      description: 'Show keyboard shortcuts (⌘/)',
      category: 'Help',
    },
  ]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--color-bg)]">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => useWorkflowStore.getState().setSidebarOpen(false)}
        collapsible
        collapsed={sidebarCollapsed}
        onCollapseChange={useWorkflowStore.getState().setSidebarCollapsed}
        width={280}
      >
        <SidebarContent isCollapsed={sidebarCollapsed} />
      </Sidebar>

      {/* Main content area */}
      <main className={cn(
        'flex-1 flex flex-col overflow-hidden transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-[280px]'
      )}>
        {/* Top Bar */}
        <TopBar />

        {/* Canvas Area */}
        <div className="flex-1 relative overflow-hidden">
          <WorkflowCanvas />

          {/* Canvas Toolbar */}
          <CanvasToolbar />

          {/* Execution Progress */}
          <ExecutionProgress />

          {/* Error Toast */}
          <ErrorToast />

          {/* Node Settings Modal */}
          <NodeSettingsModal
            isOpen={!!useWorkflowStore.getState().selectedNodeId}
            onClose={() => useWorkflowStore.getState().setSelectedNodeId(null)}
            nodeId={useWorkflowStore.getState().selectedNodeId}
          />

          {/* Confirm Dialog */}
          <ConfirmDialog
            isOpen={false}
            onClose={() => {}}
            onConfirm={() => {}}
            title=""
            message=""
          />

          {/* Keyboard Shortcuts Help */}
          <KeyboardShortcutsHelp
            isOpen={showShortcuts}
            onClose={() => setShowShortcuts(false)}
            shortcuts={shortcuts}
          />
        </div>
      </main>

      {/* Status Footer */}
      <StatusFooter />
    </div>
  );
}