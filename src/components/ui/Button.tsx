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
    'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white shadow-[var(--shadow-card)]',
  navy: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white shadow-[var(--shadow-card)]',
  amber:
    'bg-[var(--surface-tint)] hover:bg-[var(--surface-tint-hover)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-[var(--shadow-card)]',
  coral:
    'bg-[var(--accent-secondary)] hover:bg-[var(--accent-primary)] text-white shadow-[var(--shadow-card)]',
  green:
    'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white shadow-[var(--shadow-card)]',
  accent:
    'bg-[var(--accent-secondary)] hover:bg-[var(--accent-primary)] text-white shadow-[var(--shadow-card)]',
  secondary:
    'bg-[var(--surface-tint)] hover:bg-[var(--surface-tint-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)]',
  outline:
    'border border-[var(--border-default)] bg-[var(--surface-card)] hover:bg-[var(--surface-tint)] text-[var(--text-primary)]',
  ghost: 'text-[var(--text-primary)] hover:bg-[var(--surface-tint)]',
  danger:
    'bg-[var(--danger-solid)] hover:bg-[var(--danger-solid-hover)] text-white shadow-[var(--shadow-card)]',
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
      className={`inline-flex items-center justify-center font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] disabled:opacity-50 disabled:cursor-not-allowed sm:whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};
