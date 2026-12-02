import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

interface DropdownProps {
  label: string;
  items: DropdownOption[];
}

export const Dropdown: React.FC<DropdownProps> = ({ label, items }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#071e15] px-3 py-2 text-xs font-bold text-slate-700 dark:text-emerald-100 hover:bg-slate-50"
      >
        <span>{label}</span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-48 rounded-xl border border-slate-200 dark:border-emerald-800 bg-white dark:bg-[#071e15] shadow-xl py-1 z-30"
        >
          {items.map((item) => (
            <button
              key={item.label}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className={`w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-emerald-900/50 ${
                item.danger
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-700 dark:text-emerald-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
