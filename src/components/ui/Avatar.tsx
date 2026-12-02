import React from 'react';

interface AvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'emerald' | 'orange' | 'teal';
}

const SIZE_MAP = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
};

const TONE_MAP = {
  emerald: 'bg-emerald-100 text-[#063a23] dark:bg-emerald-900 dark:text-emerald-200',
  orange: 'bg-orange-100 text-[#c2410c] dark:bg-orange-950 dark:text-orange-200',
  teal: 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200',
};

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  size = 'md',
  tone = 'emerald',
}) => (
  <div
    className={`rounded-full font-extrabold flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${TONE_MAP[tone]}`}
    aria-hidden="true"
  >
    {initials}
  </div>
);
