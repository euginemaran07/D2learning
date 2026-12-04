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
  navy: 'bg-[#172347]/10 text-[#172347] dark:bg-[#2a3f7d]/60 dark:text-slate-100',
  amber: 'bg-[#FCD264]/30 text-[#7A5600] dark:bg-amber-950/70 dark:text-amber-200',
  coral: 'bg-[#F98B69]/20 text-[#C2410C] dark:bg-orange-950/80 dark:text-orange-200',
  green: 'bg-[#1E9E6A]/15 text-[#14744D] dark:bg-emerald-900/60 dark:text-emerald-200',
  emerald: 'bg-[#1E9E6A]/15 text-[#14744D] dark:bg-emerald-900/60 dark:text-emerald-200',
  orange: 'bg-[#F98B69]/20 text-[#C2410C] dark:bg-orange-950/80 dark:text-orange-200',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-200',
  teal: 'bg-[#1A8CB0]/15 text-[#126885] dark:bg-teal-950/80 dark:text-teal-200',
  purple: 'bg-[#9333EA]/12 text-[#7E22CE] dark:bg-purple-950/70 dark:text-purple-200',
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
