import React from 'react';

type BadgeTone = 'emerald' | 'orange' | 'amber' | 'slate' | 'red' | 'teal';

const TONE_MAP: Record<BadgeTone, string> = {
  emerald:
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200',
  orange:
    'bg-orange-100 text-orange-900 dark:bg-orange-950/80 dark:text-orange-200',
  amber:
    'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200',
  slate:
    'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  red:
    'bg-red-100 text-red-900 dark:bg-red-950/80 dark:text-red-200',
  teal:
    'bg-teal-100 text-teal-900 dark:bg-teal-950/80 dark:text-teal-200',
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  tone = 'slate',
  className = '',
  children,
}) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE_MAP[tone]} ${className}`}
  >
    {children}
  </span>
);
