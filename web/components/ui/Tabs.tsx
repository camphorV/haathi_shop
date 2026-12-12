'use client';

import { useId, useState, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({ items, defaultId }: { items: readonly TabItem[]; defaultId?: string }) {
  const baseId = useId();
  const [activeId, setActiveId] = useState<string>(defaultId ?? items[0]?.id ?? '');

  return (
    <div>
      <div
        role="tablist"
        aria-label="Equipment details"
        className="flex flex-wrap gap-1 border-b border-slate-200"
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={`cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'border-[#c8102e] text-[#c8102e]'
                  : 'border-transparent text-slate-600 hover:text-[#0f233d]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={`${baseId}-panel-${item.id}`}
            aria-labelledby={`${baseId}-tab-${item.id}`}
            hidden={!isActive}
            className="pt-5"
          >
            {isActive && item.content}
          </div>
        );
      })}
    </div>
  );
}
