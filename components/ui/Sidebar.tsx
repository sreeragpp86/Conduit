'use client';

import { useState, ReactNode, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Drawer } from './Drawer';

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
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="text-sm font-semibold text-white">Menu</h2>
            <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close sidebar">
              <ChevronRight size={16} />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      </Drawer>
    );
  }

  // Desktop sidebar
  return (
    <>
      <aside
        className={cn(
          'fixed left-0 top-0 z-[300] h-full bg-white/5 [data-theme="light"]:bg-white',
          'border-r border-white/10 [data-theme="light"]:border-gray-200',
          'flex flex-col transition-all duration-300 ease-out',
          'overflow-y-auto',
          collapsed ? 'w-16' : `w-[${width}px]`
        )}
        aria-label="Sidebar"
      >
        {collapsible && (
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'mx-2 mt-2 w-[calc(100%-0.5rem)]',
              collapsed ? 'justify-center' : 'justify-between'
            )}
            onClick={() => onCollapseChange?.(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {!collapsed && <span className="text-xs font-mono text-white/50">Menu</span>}
            {collapsed ? (
              <ChevronRight size={14} />
            ) : (
              <ChevronLeft size={14} />
            )}
          </Button>
        )}
        <div
          className={cn(
            'flex-1 overflow-y-auto p-4',
            collapsed && 'px-2'
          )}
        >
          {children}
        </div>
      </aside>

      {/* Overlay for mobile (handled by Drawer) */}
    </>
  );
}