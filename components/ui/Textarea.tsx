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
              error ? 'text-[var(--color-danger)]' : 'text-[var(--color-fg-muted)]'
            )}
          >
            {label}
            {required && <span className="text-[var(--color-danger)] ml-1" aria-hidden="true">*</span>}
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
              'w-full resize-none rounded-lg bg-[var(--color-bg-subtle)] border text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)]',
              'text-xs font-mono transition-[border-color,box-shadow,background-color] duration-150',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'px-3 py-2.5',
              error
                ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/15'
                : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:ring-[var(--color-primary)]/15',
              className
            )}
            {...props}
          />
          {showCharCount && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <span
                id={countId}
                className={cn(
                  'text-[10px] font-mono tabular-nums',
                  maxLength && currentLength > maxLength ? 'text-[var(--color-danger)]' : 'text-[var(--color-fg-subtle)]'
                )}
                aria-live="polite"
              >
                {currentLength}{maxLength && ` / ${maxLength}`}
              </span>
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-xs text-[var(--color-danger)]" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-xs text-[var(--color-fg-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';