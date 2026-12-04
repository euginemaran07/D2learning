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
      className={`inline-flex items-center gap-1.5 p-1.5 rounded-full bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 shadow-xs overflow-x-auto max-w-full ${className}`}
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
                ? 'bg-[#063a23] text-white shadow-xs dark:bg-emerald-600'
                : 'text-slate-600 dark:text-emerald-200 hover:text-[#0c462e] dark:hover:text-white hover:bg-[#f0faf5] dark:hover:bg-[#082419]'
            }`}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  active
                    ? 'bg-amber-400 text-[#063a23]'
                    : 'bg-[#f0faf5] text-[#0c462e] dark:bg-[#082419] dark:text-emerald-200'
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
