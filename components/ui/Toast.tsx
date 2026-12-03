'use client';

import { useEffect, useId } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Toast } from '@/types';

interface ToastProps {
  toast: Toast;
  onClose: (id: string) => void;
}

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const iconColors = {
  success: 'text-emerald-400',
  error: 'text-red-400',
  warning: 'text-amber-400',
  info: 'text-blue-400',
};

const bgColors = {
  success: 'bg-emerald-500/10 border-emerald-500/20',
  error: 'bg-red-500/10 border-red-500/20',
  warning: 'bg-amber-500/10 border-amber-500/20',
  info: 'bg-blue-500/10 border-blue-500/20',
};

export function ToastComponent({ toast, onClose }: ToastProps) {
  const id = useId();
  const Icon = iconMap[toast.type];

  useEffect(() => {
    if (toast.duration !== 0) {
      const duration = toast.duration ?? 5000;
      const timer = setTimeout(() => onClose(toast.id), duration);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  return (
    <div
      id={id}
      role="alert"
      aria-live="polite"
      className={cn(
        'flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg',
        'animate-in slide-in-from-right duration-300',
        'bg-white/5 dark:bg-white/5 [data-theme=light]:bg-white',
        'backdrop-blur-xl',
        bgColors[toast.type]
      )}
    >
      <div className={cn('flex-shrink-0 mt-0.5', iconColors[toast.type])}>
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white/90 [data-theme=light]:text-gray-900">{toast.message}</p>
        {toast.action && (
          <button
            onClick={toast.action.onClick}
            className="mt-2 text-xs font-medium text-violet-400 hover:text-violet-300 [data-theme=light]:text-violet-600 [data-theme=light]:hover:text-violet-500 underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        onClick={() => onClose(toast.id)}
        className="flex-shrink-0 p-1 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/5 [data-theme=light]:text-gray-400 [data-theme=light]:hover:text-gray-600 [data-theme=light]:hover:bg-gray-100 transition-colors"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}