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
  emerald:
    'bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-subtle)]',
  orange:
    'bg-[var(--surface-tint-hover)] text-[var(--accent-secondary)] border border-[var(--border-default)]',
  teal: 'bg-[var(--surface-tint)] text-[var(--accent-secondary)] border border-[var(--border-subtle)]',
  amber:
    'bg-[var(--surface-tint-hover)] text-[var(--accent-primary)] border border-[var(--border-default)]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  tone = 'emerald',
  helper,
}) => (
  <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-5 shadow-[var(--shadow-card)] flex items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] truncate">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
      {helper && <p className="mt-1 text-xs text-[var(--text-muted)] truncate">{helper}</p>}
    </div>
    <div
      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${TONES[tone]}`}
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
    </div>
  </div>
);
