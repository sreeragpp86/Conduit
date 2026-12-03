'use client';

import { useState, useRef, useEffect, useId, useCallback, ReactNode, ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  align?: 'start' | 'center' | 'end';
  className?: string;
}

const GAP = 8;

export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 200,
  className,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    let top = 0;
    let left = 0;

    switch (side) {
      case 'top':
        top = rect.top - GAP;
        left = rect.left + rect.width / 2;
        break;
      case 'bottom':
        top = rect.bottom + GAP;
        left = rect.left + rect.width / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2;
        left = rect.left - GAP;
        break;
      case 'right':
        top = rect.top + rect.height / 2;
        left = rect.right + GAP;
        break;
    }

    // Clamp horizontal/vertical anchor away from viewport edges
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (side === 'top' || side === 'bottom') {
      left = Math.max(48, Math.min(vw - 48, left));
    } else {
      top = Math.max(24, Math.min(vh - 24, top));
    }

    setCoords({ top, left });
  }, [side]);

  const showTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      updatePosition();
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') hideTooltip();
  };

  useEffect(() => {
    if (!isVisible) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isVisible, updatePosition]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const transformBySide = {
    top: 'translate(-50%, -100%)',
    bottom: 'translate(-50%, 0)',
    left: 'translate(-100%, -50%)',
    right: 'translate(0, -50%)',
  };

  const tooltipContent = isVisible && coords && typeof document !== 'undefined' && (
    <div
      id={tooltipId}
      role="tooltip"
      style={{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        transform: transformBySide[side],
      }}
      className={cn(
        'fixed z-[700] pointer-events-none px-2.5 py-1 rounded-md',
        'bg-[#171717] text-[#F6F5F0] [data-theme=dark]:bg-[#F3F2ED] [data-theme=dark]:text-[#131417]',
        'border border-black/10 [data-theme=dark]:border-white/15',
        'text-[11px] font-mono font-medium whitespace-nowrap',
        'shadow-md'
      )}
    >
      {content}
    </div>
  );

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        onKeyDown={handleKeyDown}
        aria-describedby={isVisible ? tooltipId : undefined}
        className={cn('inline-flex', className)}
      >
        {children}
      </div>
      {tooltipContent && createPortal(tooltipContent, document.body)}
    </>
  );
}