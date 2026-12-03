'use client';

import { useState, ReactNode, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Drawer } from './Drawer';
import { Tooltip } from './Tooltip';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  width?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapseChange?: (collapsed: boolean) => void;
}

export function Sidebar({
  isOpen,
  onClose,
  children,
  width = 280,
  collapsible = true,
  collapsed = false,
  onCollapseChange,
}: SidebarProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // On mobile, render as Drawer
  if (isMobile) {
    return (
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        side="left"
        size="lg"
      >
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
            <h2 className="text-sm font-semibold text-[var(--color-fg)]">Menu</h2>
            <Tooltip content="Close menu" side="right" delay={200}>
              <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close sidebar">
                <ChevronLeft size={16} />
              </Button>
            </Tooltip>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      </Drawer>
    );
  }

  // Desktop sidebar (flow layout column, never overlaps canvas)
  return (
    <aside
      style={{ width: collapsed ? 64 : width }}
      className={cn(
        'relative shrink-0 h-full bg-[var(--color-bg-elevated)]',
        'border-r border-[var(--color-border)]',
        'flex flex-col transition-[width] duration-200 ease-out overflow-hidden'
      )}
      aria-label="Sidebar"
    >
      {collapsible && (
        <div
          className={cn(
            'flex items-center h-11 px-3 border-b border-[var(--color-border)] shrink-0',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          {!collapsed && (
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-fg-muted)]">
              Menu
            </span>
          )}
          <Tooltip content={collapsed ? 'Expand menu' : 'Collapse menu'} side="right" delay={200}>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onCollapseChange?.(!collapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </Button>
          </Tooltip>
        </div>
      )}
      <div
        className={cn(
          'flex-1 min-h-0 overflow-y-auto',
          collapsed ? 'p-2' : 'p-3'
        )}
      >
        {children}
      </div>
    </aside>
  );
}