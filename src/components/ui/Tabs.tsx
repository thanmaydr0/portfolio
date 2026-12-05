'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultId?: string;
  className?: string;
}

export function Tabs({ items, defaultId, className }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultId ?? items[0]?.id ?? '');
  const active = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className={className}>
      <div role="tablist" className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {items.map((item) => {
          const isSelected = item.id === active?.id;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'chamfer-sm cursor-pointer px-3 py-1.5 font-mono text-xs tracking-wider uppercase transition-colors',
                isSelected
                  ? 'bg-[var(--accent-primary)] font-bold text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {active && (
        <div role="tabpanel" className="pt-4">
          {active.content}
        </div>
      )}
    </div>
  );
}
