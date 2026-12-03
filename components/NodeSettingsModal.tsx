'use client';

import { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { X, Save, Loader2, Trash2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select, SelectOption } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { AnimatePresence, motion } from 'framer-motion';

interface NodeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId: string | null;
}

export function NodeSettingsModal({ isOpen, onClose, nodeId }: NodeSettingsModalProps) {
  const { nodes, updateNodeData, onNodesDelete } = useWorkflowStore();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const node = nodeId ? nodes.find(n => n.id === nodeId) : null;

  // Initialize form data when node changes
  useEffect(() => {
    if (node) {
      const data = node.data as Record<string, string>;
      const newFormData: Record<string, string> = {};
      if (data.label) newFormData.label = data.label;
      if (data.prompt !== undefined) newFormData.prompt = data.prompt;
      if (data.model !== undefined) newFormData.model = data.model;
      if (data.systemInstruction !== undefined) newFormData.systemInstruction = data.systemInstruction;
      setFormData(newFormData);
    } else {
      setFormData({});
    }
  }, [node]);

  const modelOptions: SelectOption[] = [
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
    { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
    { value: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant (Groq)' },
    { value: 'llama-3.1-70b-versatile', label: 'Llama 3.1 70B Versatile (Groq)' },
    { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B (Groq)' },
  ];

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!node) return;
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    updateNodeData(node.id, formData as any);
    setSaving(false);
    onClose();
  };

  const handleDelete = () => {
    if (!node) return;
    onNodesDelete([node]);
    onClose();
  };

  const handleDuplicate = () => {
    if (!node) return;
    // Duplicate logic would go here
    onClose();
  };

  if (!node) return null;

  const nodeTypeLabels = {
    promptNode: 'Prompt Input',
    llmNode: 'LLM Agent',
    outputNode: 'Output',
  };

  return (
    <AnimatePresence>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`${nodeTypeLabels[node.type as keyof typeof nodeTypeLabels] || 'Node'} Settings`}
        description="Configure node properties and behavior"
        size="lg"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Label */}
          <Input
            label="Label"
            value={formData.label || ''}
            onChange={(e) => handleChange('label', e.target.value)}
            placeholder="Enter node label"
          />

          {/* Type-specific fields */}
          {node.type === 'promptNode' && (
            <Textarea
              label="Prompt"
              value={formData.prompt || ''}
              onChange={(e) => handleChange('prompt', e.target.value)}
              placeholder="Enter your prompt here..."
              rows={6}
              showCharCount
              maxLength={5000}
            />
          )}

          {node.type === 'llmNode' && (
            <>
              <Select
                label="Model"
                value={formData.model || 'gemini-2.5-flash'}
                onChange={(e) => handleChange('model', e.target.value)}
                options={modelOptions}
              />
              <Textarea
                label="System Instruction"
                value={formData.systemInstruction || ''}
                onChange={(e) => handleChange('systemInstruction', e.target.value)}
                placeholder="Optional: System instruction for the model..."
                rows={4}
                showCharCount
                maxLength={2000}
              />
            </>
          )}

          {node.type === 'outputNode' && (
            <div className="space-y-2">
              <span className="block text-xs font-mono uppercase tracking-wider text-[var(--color-fg-muted)] mb-1.5">
                Output Preview
              </span>
              <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border)] rounded-lg p-3 min-h-[100px] font-mono text-xs text-[var(--color-fg)] whitespace-pre-wrap">
                {(node.data as any).output || 'No output yet'}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 pt-4 border-t border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleDuplicate} className="gap-1.5">
                <Copy size={12} />
                Duplicate
              </Button>
              <Button variant="ghost" size="sm" onClick={handleDelete} className="gap-1.5 text-[var(--color-danger)] hover:bg-[var(--color-danger-light)]">
                <Trash2 size={12} />
                Delete
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={saving}
                className="gap-1.5"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </AnimatePresence>
  );
}