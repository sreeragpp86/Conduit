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
                  'px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
                  activeCategory === category
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                    : 'text-white/50 hover:text-white/70 hover:bg-white/5'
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
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg bg-[var(--color-bg-subtle)]/50 hover:bg-[var(--color-bg-subtle)] transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xs text-white/40 font-mono uppercase tracking-wider hidden sm:inline">
                    {shortcut.category}
                  </span>
                  <span className="text-sm text-white/90 truncate">{shortcut.description}</span>
                </div>
                <kbd className={cn(
                  'flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono',
                  'bg-white/5 [data-theme=light]:bg-gray-100',
                  'border border-white/10 [data-theme=light]:border-gray-200',
                  'text-white/70 [data-theme=light]:text-gray-600',
                  'whitespace-nowrap flex-shrink-0'
                )}>
                  {formatShortcut(shortcut)}
                </kbd>
              </motion.div>
            ))}
          </div>

          {filteredShortcuts.length === 0 && (
            <div className="text-center py-8 text-white/40">
              <Keyboard size={24} className="mx-auto mb-2 opacity-30" />
              <p>No shortcuts in this category</p>
            </div>
          )}
        </div>
      </Modal>
    </AnimatePresence>
  );
}