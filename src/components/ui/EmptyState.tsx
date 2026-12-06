import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  icon,
}) => (
  <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 sm:p-10 text-center space-y-3 shadow-[var(--shadow-card)]">
    <div className="w-12 h-12 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-[var(--accent-primary)] flex items-center justify-center mx-auto">
      {icon ?? <Inbox className="w-6 h-6" />}
    </div>
    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{title}</h3>
    <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
