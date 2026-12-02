import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#063a23] hover:bg-[#095131] text-white shadow-sm dark:bg-emerald-600 dark:hover:bg-emerald-500',
  accent:
    'bg-gradient-to-r from-[#f07412] to-[#ea580c] hover:from-[#ea580c] hover:to-[#d86208] text-white shadow-sm shadow-orange-950/15',
  secondary:
    'bg-emerald-50 hover:bg-emerald-100 text-[#063a23] dark:bg-emerald-950/80 dark:text-emerald-200 dark:hover:bg-emerald-900',
  outline:
    'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100 dark:hover:bg-emerald-900/50',
  ghost:
    'text-slate-700 hover:bg-slate-100 dark:text-emerald-100 dark:hover:bg-emerald-900/40',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-sm dark:bg-red-700 dark:hover:bg-red-600',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'min-h-11 sm:min-h-9 px-3.5 py-2 sm:py-1.5 text-sm sm:text-xs rounded-lg gap-1.5',
  md: 'min-h-11 px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'min-h-12 px-6 py-3.5 text-sm rounded-xl gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:opacity-50 disabled:cursor-not-allowed sm:whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};
