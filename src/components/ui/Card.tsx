import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div
    className={`rounded-3xl border border-slate-200/90 dark:border-emerald-900 bg-white dark:bg-[#071e15] shadow-[0_2px_14px_rgba(6,58,35,0.04)] ${className}`}
  >
    {children}
  </div>
);
