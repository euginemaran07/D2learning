import React from 'react';

export type BadgeTone =
  | 'navy'
  | 'amber'
  | 'coral'
  | 'green'
  | 'teal'
  | 'purple'
  | 'emerald'
  | 'orange'
  | 'slate'
  | 'red';

const TONE_MAP: Record<BadgeTone, string> = {
  navy: 'bg-emerald-50 text-[#0c462e] dark:bg-emerald-950 dark:text-emerald-200',
  amber: 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200',
  coral: 'bg-orange-100 text-[#c2410c] dark:bg-orange-950/80 dark:text-orange-200',
  green: 'bg-emerald-100 text-[#065f46] dark:bg-emerald-900/60 dark:text-emerald-200',
  emerald: 'bg-emerald-100 text-[#065f46] dark:bg-emerald-900/60 dark:text-emerald-200',
  orange: 'bg-orange-100 text-[#c2410c] dark:bg-orange-950/80 dark:text-orange-200',
  slate: 'bg-slate-100 text-slate-700 dark:bg-[#082419] dark:text-emerald-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-200',
  teal: 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-200',
  purple: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-200',
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'slate', className = '', children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE_MAP[tone]} ${className}`}
  >
    {children}
  </span>
);
