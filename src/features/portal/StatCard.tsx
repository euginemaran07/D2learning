import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'emerald' | 'orange' | 'teal' | 'amber';
  helper?: string;
}

const TONES: Record<NonNullable<StatCardProps['tone']>, string> = {
  emerald: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300',
  teal: 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  tone = 'emerald',
  helper,
}) => (
  <div className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-5 shadow-xs flex items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300/80 truncate">
        {label}
      </p>
      <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tabular-nums">
        {value}
      </p>
      {helper && (
        <p className="mt-1 text-xs text-slate-500 dark:text-emerald-200/70 truncate">
          {helper}
        </p>
      )}
    </div>
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
      <Icon className="w-5 h-5" aria-hidden="true" />
    </div>
  </div>
);
