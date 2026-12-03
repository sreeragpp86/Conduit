'use client';

import { useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { X, Key, Save, Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { AnimatePresence, motion } from 'framer-motion';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const { apiKeys, setApiKeys } = useWorkflowStore();
  const [groqKey, setGroqKey] = useState(apiKeys.groq || '');
  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini || '');
  const [showGroq, setShowGroq] = useState(false);
  const [showGemini, setShowGemini] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    setApiKeys({ groq: groqKey, gemini: geminiKey });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClose = () => {
    setGroqKey(apiKeys.groq || '');
    setGeminiKey(apiKeys.gemini || '');
    onClose();
  };

  return (
    <AnimatePresence>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="API Keys"
        description="Configure your API keys for LLM providers. Keys are stored locally in your browser."
        size="md"
      >
        <div className="space-y-4">
          {/* Groq API Key */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--color-fg-muted)] mb-2">
              Groq API Key
            </label>
            <div className="relative">
              <Input
                type={showGroq ? 'text' : 'password'}
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                placeholder="gsk_..."
                leftIcon={<Key size={14} className="text-[var(--color-fg-subtle)]" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowGroq(!showGroq)}
                    className="text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors cursor-pointer"
                    aria-label={showGroq ? 'Hide key' : 'Show key'}
                  >
                    {showGroq ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
                className="pr-12"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--color-fg-muted)]">
              Get your key from <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">Groq Console</a>
            </p>
          </div>

          {/* Gemini API Key */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--color-fg-muted)] mb-2">
              Gemini API Key
            </label>
            <div className="relative">
              <Input
                type={showGemini ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIza..."
                leftIcon={<Key size={14} className="text-[var(--color-fg-subtle)]" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowGemini(!showGemini)}
                    className="text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors cursor-pointer"
                    aria-label={showGemini ? 'Hide key' : 'Show key'}
                  >
                    {showGemini ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
                className="pr-12"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--color-fg-muted)]">
              Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">Google AI Studio</a>
            </p>
          </div>

          {/* Status message */}
          {saved && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-success-light)] border border-[var(--color-success)]/25 text-[var(--color-success)] text-sm"
            >
              <Check size={14} />
              <span>API keys saved successfully</span>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving}
              className="gap-1.5"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Saving...' : 'Save Keys'}
            </Button>
          </div>
        </div>
      </Modal>
    </AnimatePresence>
  );
}
