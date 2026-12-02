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
  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-emerald-800 bg-white dark:bg-[#071e15] p-10 text-center space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/50 text-[#063a23] dark:text-emerald-300 flex items-center justify-center mx-auto">
      {icon ?? <Inbox className="w-6 h-6" />}
    </div>
    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
    <p className="text-xs text-slate-600 dark:text-emerald-200/75 max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
