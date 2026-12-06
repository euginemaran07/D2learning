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
  navy: 'bg-[var(--accent-primary)] text-white',
  amber:
    'bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-strong)]',
  teal: 'bg-[var(--accent-secondary)] text-white',
  coral: 'bg-[var(--accent-secondary)] text-white',
  emerald:
    'bg-[var(--surface-tint)] text-[var(--text-primary)] border border-[var(--border-default)]',
  orange:
    'bg-[var(--surface-tint-hover)] text-[var(--accent-primary)] border border-[var(--border-strong)]',
};

export const Avatar: React.FC<AvatarProps> = ({ initials, size = 'md', tone = 'navy' }) => (
  <div
    className={`rounded-xl font-bold flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${TONE_MAP[tone]}`}
    aria-hidden="true"
  >
    {initials}
  </div>
);
