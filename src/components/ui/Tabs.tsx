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
      className={`inline-flex items-center gap-1.5 p-1.5 rounded-full bg-white dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 shadow-xs overflow-x-auto max-w-full ${className}`}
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
            className={`min-h-10 sm:min-h-9 px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors inline-flex items-center gap-2 ${
              active
                ? 'bg-[#172347] text-white shadow-xs dark:bg-[#233568]'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#172347] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  active
                    ? 'bg-[#FCD264] text-[#172347]'
                    : 'bg-[#EEF2F7] text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
