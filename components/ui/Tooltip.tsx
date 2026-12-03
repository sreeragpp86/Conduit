'use client';

import { useState, useRef, useEffect, ReactNode, ReactElement, cloneElement, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  align?: 'start' | 'center' | 'end';
}

const sideStyles = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowStyles = {
  top: 'top-full left-1/2 -translate-x-1/2 border-t-white/10 [data-theme=light]:border-t-gray-200',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-white/10 [data-theme=light]:border-b-gray-200',
  left: 'left-full top-1/2 -translate-y-1/2 border-l-white/10 [data-theme=light]:border-l-gray-200',
  right: 'right-full top-1/2 -translate-y-1/2 border-r-white/10 [data-theme=light]:border-r-gray-200',
};

interface TooltipTriggerProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  'aria-describedby': string | undefined;
  ref: (el: HTMLElement | null) => void;
}

export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 200,
  align = 'center',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const showTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') hideTooltip();
  };

  // Wrap child in a div to attach event listeners
  const childWithListeners = (
    <div
      ref={triggerRef}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
      onKeyDown={handleKeyDown}
      aria-describedby={isVisible ? 'tooltip-content' : undefined}
      style={{ display: 'inline-block' }}
    >
      {children}
    </div>
  );

  const tooltipContent = isVisible && (
    <div
      ref={tooltipRef}
      id="tooltip-content"
      role="tooltip"
      className={cn(
        'fixed z-[700] px-2.5 py-1.5 rounded-lg',
        'bg-white/10 [data-theme=light]:bg-gray-900',
        'border border-white/10 [data-theme=light]:border-gray-700',
        'text-white/90 [data-theme=light]:text-white',
        'text-xs font-mono whitespace-nowrap',
        'shadow-lg shadow-black/50',
        'animate-in fade-in-0 zoom-in-95 duration-150',
        sideStyles[side]
      )}
    >
      <div className="relative">
        {content}
        <div
          className={cn(
            'absolute w-0 h-0 border-4 border-transparent',
            arrowStyles[side]
          )}
          aria-hidden="true"
        />
      </div>
    </div>
  );

  return (
    <>
      {childWithListeners}
      {tooltipContent && createPortal(tooltipContent, document.body)}
    </>
  );
}