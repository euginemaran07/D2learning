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
  navy: 'bg-[var(--surface-tint)] text-[var(--text-primary)] border border-[var(--border-default)]',
  amber:
    'bg-[var(--surface-tint)] text-[var(--accent-secondary)] border border-[var(--border-strong)]',
  coral:
    'bg-[var(--surface-tint-hover)] text-[var(--accent-primary)] border border-[var(--border-strong)]',
  green: 'bg-[var(--accent-primary)] text-white',
  emerald:
    'bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-default)]',
  orange:
    'bg-[var(--surface-tint-hover)] text-[var(--accent-primary)] border border-[var(--border-default)]',
  slate:
    'bg-[var(--surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]',
  red: 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]',
  teal: 'bg-[var(--surface-tint)] text-[var(--accent-secondary)] border border-[var(--border-default)]',
  purple:
    'bg-[var(--surface-subtle)] text-[var(--text-primary)] border border-[var(--border-default)]',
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
