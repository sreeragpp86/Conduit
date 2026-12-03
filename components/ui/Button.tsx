'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center gap-2 font-medium rounded-lg
      transition-all duration-200 ease-out
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      active:scale-[0.98]
    `;

    const variantStyles = {
      primary: `
        bg-gradient-to-r from-violet-600 to-blue-600 text-white
        hover:from-violet-500 hover:to-blue-500
        shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35
        focus-visible:ring-violet-500/50
      `,
      secondary: `
        bg-white/10 text-white/90 border border-white/10
        hover:bg-white/15 hover:border-white/20
        focus-visible:ring-white/30
        [data-theme="light"]:bg-gray-100 [data-theme="light"]:text-gray-900 [data-theme="light"]:border-gray-200
        [data-theme="light"]:hover:bg-gray-200 [data-theme="light"]:hover:border-gray-300
      `,
      ghost: `
        text-white/70 hover:text-white hover:bg-white/5
        [data-theme="light"]:text-gray-700 [data-theme="light"]:hover:text-gray-900 [data-theme="light"]:hover:bg-gray-100
        focus-visible:ring-white/30
      `,
      danger: `
        bg-gradient-to-r from-red-600 to-rose-600 text-white
        hover:from-red-500 hover:to-rose-500
        shadow-lg shadow-red-500/25 hover:shadow-red-500/35
        focus-visible:ring-red-500/50
      `,
      outline: `
        border-2 border-violet-500/50 text-violet-400 bg-transparent
        hover:bg-violet-500/10 hover:border-violet-500
        [data-theme="light"]:border-violet-600 [data-theme="light"]:text-violet-600 [data-theme="light"]:hover:bg-violet-50
        focus-visible:ring-violet-500/50
      `,
    };

    const sizeStyles = {
      xs: 'px-2 py-1 text-[10px] gap-1',
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2 text-sm gap-2',
      lg: 'px-6 py-3 text-base gap-2.5',
      icon: 'h-8 w-8 p-0',
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], widthStyles, className)}
        style={style}
        {...props}
      >
        {loading ? (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : leftIcon ? (
          <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
        ) : null}
        <span className="truncate">{children}</span>
        {!loading && rightIcon && (
          <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';