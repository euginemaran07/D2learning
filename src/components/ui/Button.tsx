import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'navy'
    | 'amber'
    | 'coral'
    | 'green'
    | 'secondary'
    | 'accent'
    | 'outline'
    | 'ghost'
    | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#063a23] hover:bg-emerald-900 text-white shadow-sm dark:bg-emerald-600 dark:hover:bg-emerald-500',
  navy: 'bg-[#063a23] hover:bg-emerald-900 text-white shadow-sm dark:bg-emerald-600 dark:hover:bg-emerald-500',
  amber: 'bg-amber-400 hover:bg-amber-300 text-[#063a23] shadow-xs',
  coral: 'bg-[#ea580c] hover:bg-[#c2410c] text-white shadow-sm',
  green: 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm',
  accent: 'bg-[#ea580c] hover:bg-[#c2410c] text-white shadow-sm',
  secondary:
    'bg-[#f0faf5] hover:bg-emerald-100 text-[#0c462e] dark:bg-[#082419] dark:text-emerald-100 dark:hover:bg-emerald-950',
  outline:
    'border border-slate-200 bg-white hover:bg-[#f0faf5] text-[#0c462e] dark:border-emerald-800 dark:bg-[#071e15] dark:text-emerald-100 dark:hover:bg-emerald-950',
  ghost:
    'text-[#0c462e] hover:bg-[#f0faf5] dark:text-emerald-100 dark:hover:bg-emerald-950/70',
  danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'min-h-10 sm:min-h-9 px-3.5 py-2 sm:py-1.5 text-xs rounded-xl gap-1.5',
  md: 'min-h-11 px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'min-h-12 px-6 py-3 text-sm rounded-xl gap-2',
  icon: 'w-10 h-10 p-0 rounded-xl',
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
      className={`inline-flex items-center justify-center font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c] disabled:opacity-50 disabled:cursor-not-allowed sm:whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};
