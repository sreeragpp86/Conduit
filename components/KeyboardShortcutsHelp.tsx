'use client';

import { useState } from 'react';
import { formatShortcut, Shortcut } from '@/hooks/useKeyboardShortcuts';
import { cn } from '@/lib/utils';
import { X, Keyboard } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AnimatePresence, motion } from 'framer-motion';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
  shortcuts: Shortcut[];
}

export function KeyboardShortcutsHelp({ isOpen, onClose, shortcuts }: KeyboardShortcutsHelpProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(shortcuts.map(s => s.category)))];

  const filteredShortcuts = activeCategory === 'All'
    ? shortcuts
    : shortcuts.filter(s => s.category === activeCategory);

  return (
    <AnimatePresence>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Keyboard Shortcuts"
        description="Quick reference for keyboard shortcuts"
        size="lg"
      >
        <div className="space-y-4">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Shortcut categories">
            {categories.map(category => (
              <button
                key={category}
                role="tab"
                aria-selected={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer',
                  activeCategory === category
                    ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] border border-[var(--color-primary)]/30 font-semibold'
                    : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Shortcuts list */}
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {filteredShortcuts.map((shortcut, index) => (
              <motion.div
                key={`${shortcut.category}-${index}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg bg-[var(--color-bg-subtle)] hover:bg-[var(--color-bg)] border border-[var(--color-border)] transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xs text-[var(--color-fg-subtle)] font-mono uppercase tracking-wider hidden sm:inline">
                    {shortcut.category}
                  </span>
                  <span className="text-sm text-[var(--color-fg)] truncate">{shortcut.description}</span>
                </div>
                <kbd className={cn(
                  'flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono',
                  'bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-fg-muted)]',
                  'whitespace-nowrap flex-shrink-0'
                )}>
                  {formatShortcut(shortcut)}
                </kbd>
              </motion.div>
            ))}
          </div>

          {filteredShortcuts.length === 0 && (
            <div className="text-center py-8 text-[var(--color-fg-muted)]">
              <Keyboard size={24} className="mx-auto mb-2 opacity-30" />
              <p>No shortcuts in this category</p>
            </div>
          )}
        </div>
      </Modal>
    </AnimatePresence>
  );
}