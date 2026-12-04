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
  navy: 'bg-[#063a23] text-white dark:bg-emerald-700',
  amber: 'bg-amber-400 text-[#063a23]',
  teal: 'bg-teal-700 text-white',
  coral: 'bg-[#ea580c] text-white',
  emerald: 'bg-[#f0faf5] text-[#0c462e] dark:bg-[#082419] dark:text-emerald-100',
  orange: 'bg-amber-400 text-[#063a23]',
};

export const Avatar: React.FC<AvatarProps> = ({ initials, size = 'md', tone = 'navy' }) => (
  <div
    className={`rounded-xl font-bold flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${TONE_MAP[tone]}`}
    aria-hidden="true"
  >
    {initials}
  </div>
);
