import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div
    className={`rounded-3xl border border-[#E8EDF3] dark:border-slate-700/80 bg-white dark:bg-[#111c3a] shadow-[0_2px_14px_rgba(23,35,71,0.04)] ${className}`}
  >
    {children}
  </div>
);
