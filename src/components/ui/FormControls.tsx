import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

const CONTROL_BASE =
  'w-full min-h-11 rounded-xl border bg-[var(--surface-card)] px-3.5 py-2.5 text-base md:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]/25 focus:border-[var(--accent-primary)] disabled:opacity-60 disabled:bg-[var(--surface-subtle)]';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ hasError, className = '', ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError ? 'true' : undefined}
      className={`${CONTROL_BASE} ${
        hasError
          ? 'border-[var(--danger-border)] focus:ring-[var(--danger-solid)]/25 focus:border-[var(--danger-solid)]'
          : 'border-[var(--border-default)]'
      } ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export interface PasswordInputProps extends Omit<InputProps, 'type'> {
  leftIcon?: React.ReactNode;
}

/** Password field with a show/hide visibility toggle button. */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ leftIcon, className = '', ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] flex items-center"
          >
            {leftIcon}
          </span>
        )}
        <Input
          ref={ref}
          type={showPassword ? 'text' : 'password'}
          className={`${leftIcon ? 'pl-10' : ''} pr-10 ${className}`.trim()}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    );
  }
);
PasswordInput.displayName = 'PasswordInput';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ hasError, className = '', children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError ? 'true' : undefined}
      className={`${CONTROL_BASE} ${
        hasError
          ? 'border-[var(--danger-border)] focus:ring-[var(--danger-solid)]/25 focus:border-[var(--danger-solid)]'
          : 'border-[var(--border-default)]'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError, className = '', ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={hasError ? 'true' : undefined}
      className={`${CONTROL_BASE} resize-y ${
        hasError
          ? 'border-[var(--danger-border)] focus:ring-[var(--danger-solid)]/25 focus:border-[var(--danger-solid)]'
          : 'border-[var(--border-default)]'
      } ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}) => {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-bold uppercase tracking-wider text-[var(--text-body)]"
      >
        {label}
        {required && (
          <span className="text-[var(--accent-secondary)] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-semibold text-[var(--danger-text)]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
};
