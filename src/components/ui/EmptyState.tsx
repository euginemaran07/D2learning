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
  <div className="rounded-3xl border border-dashed border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111c3a] p-8 sm:p-10 text-center space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-[#EEF2F7] dark:bg-slate-800 text-[#172347] dark:text-amber-300 flex items-center justify-center mx-auto">
      {icon ?? <Inbox className="w-6 h-6" />}
    </div>
    <h3 className="text-base font-bold text-[#172347] dark:text-white">{title}</h3>
    <p className="text-xs text-slate-500 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
