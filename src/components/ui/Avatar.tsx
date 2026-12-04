import React from 'react';

interface AvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'navy' | 'amber' | 'teal' | 'coral' | 'emerald' | 'orange';
}

const SIZE_MAP = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

const TONE_MAP = {
  navy: 'bg-[#172347] text-white dark:bg-[#233568]',
  amber: 'bg-[#FCD264] text-[#172347]',
  teal: 'bg-[#1A8CB0] text-white',
  coral: 'bg-[#F98B69] text-white',
  emerald: 'bg-[#EEF2F7] text-[#172347] dark:bg-slate-800 dark:text-slate-100',
  orange: 'bg-[#FCD264] text-[#172347]',
};

export const Avatar: React.FC<AvatarProps> = ({ initials, size = 'md', tone = 'navy' }) => (
  <div
    className={`rounded-xl font-bold flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${TONE_MAP[tone]}`}
    aria-hidden="true"
  >
    {initials}
  </div>
);
