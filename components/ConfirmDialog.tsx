'use client';

import { useWorkflowStore } from '@/store/workflowStore';
import { cn } from '@/lib/utils';
import { AlertTriangle, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AnimatePresence, motion } from 'framer-motion';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary' | 'warning';
  icon?: React.ReactNode;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  icon,
}: ConfirmDialogProps) {
  const variantStyles = {
    danger: {
      iconBg: 'bg-red-500/20',
      iconColor: 'text-red-400',
      buttonBg: 'bg-red-500 hover:bg-red-600',
      border: 'border-red-500/20',
    },
    primary: {
      iconBg: 'bg-violet-500/20',
      iconColor: 'text-violet-400',
      buttonBg: 'bg-violet-500 hover:bg-violet-600',
      border: 'border-violet-500/20',
    },
    warning: {
      iconBg: 'bg-amber-500/20',
      iconColor: 'text-amber-400',
      buttonBg: 'bg-amber-500 hover:bg-amber-600',
      border: 'border-amber-500/20',
    },
  };

  const styles = variantStyles[variant];
  const defaultIcon = variant === 'danger' ? <AlertTriangle size={20} /> : variant === 'warning' ? <AlertTriangle size={20} /> : <Check size={20} />;

  return (
    <AnimatePresence>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={title}
        size="sm"
        showCloseButton={false}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className={cn(
              'flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl',
              styles.iconBg,
              styles.iconColor
            )}>
              {icon || defaultIcon}
            </div>
            <div className="flex-1">
              <p className="text-sm text-white/90">{message}</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
            <Button variant="ghost" onClick={onClose}>
              {cancelText}
            </Button>
            <Button
              variant="primary"
              onClick={onConfirm}
              className={cn('gap-1.5', styles.buttonBg)}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </Modal>
    </AnimatePresence>
  );
}
