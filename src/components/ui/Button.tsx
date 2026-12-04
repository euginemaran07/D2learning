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
    'bg-[#172347] hover:bg-[#0F1B3D] text-white shadow-sm dark:bg-[#233568] dark:hover:bg-[#2c427f]',
  navy: 'bg-[#172347] hover:bg-[#0F1B3D] text-white shadow-sm dark:bg-[#233568] dark:hover:bg-[#2c427f]',
  amber: 'bg-[#FCD264] hover:bg-[#f6c443] text-[#172347] shadow-xs',
  coral: 'bg-[#F26B3A] hover:bg-[#e15928] text-white shadow-sm',
  green: 'bg-[#1E9E6A] hover:bg-[#178558] text-white shadow-sm',
  accent: 'bg-[#F26B3A] hover:bg-[#e15928] text-white shadow-sm',
  secondary:
    'bg-[#EEF2F7] hover:bg-[#E2E8F0] text-[#172347] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
  outline:
    'border border-[#E8EDF3] bg-white hover:bg-slate-50 text-[#172347] dark:border-slate-700 dark:bg-[#111c3a] dark:text-slate-100 dark:hover:bg-slate-800',
  ghost: 'text-[#172347] hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800/70',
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
      className={`inline-flex items-center justify-center font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F26B3A] disabled:opacity-50 disabled:cursor-not-allowed sm:whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};
