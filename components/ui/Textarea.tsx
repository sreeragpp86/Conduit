'use client';

import { forwardRef, TextareaHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showCharCount?: boolean;
  maxLength?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      showCharCount = false,
      maxLength,
      className,
      id,
      disabled,
      required,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const textareaId = id || generatedId;
    const errorId = error ? `${textareaId}-error` : undefined;
    const helperId = helperText ? `${textareaId}-helper` : undefined;
    const countId = showCharCount ? `${textareaId}-count` : undefined;

    const describedBy = [errorId, helperId, countId].filter(Boolean).join(' ') || undefined;

    const currentLength = typeof value === 'string' ? value.length : Array.isArray(value) ? value[0]?.length || 0 : 0;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(
              'block text-xs font-mono uppercase tracking-wider mb-1.5',
              error ? 'text-red-400/80' : 'text-white/60'
            )}
          >
            {label}
            {required && <span className="text-red-400 ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          <textarea
            ref={ref}
            id={textareaId}
            disabled={disabled}
            required={required}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            value={value}
            onChange={onChange}
            className={cn(
              'w-full resize-none rounded-lg bg-white/[0.04] border text-white/90 placeholder-white/20',
              'text-xs font-mono transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'px-3 py-2.5',
              error
                ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                : 'border-white/10 hover:border-white/20 focus:border-violet-500/60 focus:ring-violet-500/20 [data-theme="light"]:border-gray-200 [data-theme="light"]:hover:border-gray-300 [data-theme="light"]:focus:border-violet-500'
            )}
            {...props}
          />
          {showCharCount && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <span
                id={countId}
                className={cn(
                  'text-[10px] font-mono',
                  maxLength && currentLength > maxLength ? 'text-red-400' : 'text-white/30'
                )}
                aria-live="polite"
              >
                {currentLength}{maxLength && ` / ${maxLength}`}
              </span>
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-xs text-red-400/80" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-xs text-white/40">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';