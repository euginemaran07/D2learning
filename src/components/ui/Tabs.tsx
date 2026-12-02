import React from 'react';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      data-allow-x-scroll="true"
      className={`inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-emerald-950/70 border border-slate-200 dark:border-emerald-900 overflow-x-auto max-w-full ${className}`}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`min-h-11 sm:min-h-9 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              active
                ? 'bg-[#063a23] text-white shadow-xs dark:bg-emerald-600'
                : 'text-slate-700 dark:text-emerald-200 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="ml-1.5 opacity-75 tabular-nums">({item.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
