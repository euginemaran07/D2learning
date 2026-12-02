import React from 'react';

const CONTROL_BASE =
  'w-full min-h-11 rounded-xl border bg-white px-3.5 py-2.5 text-base md:text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700/40 focus:border-[#063a23] disabled:opacity-60 disabled:bg-slate-50 dark:bg-[#071f15] dark:text-emerald-50 dark:border-emerald-800/80 dark:placeholder:text-emerald-200/40 dark:focus:border-emerald-400';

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
          ? 'border-red-500 focus:ring-red-500/30 focus:border-red-600'
          : 'border-slate-200'
      } ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'Input';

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
          ? 'border-red-500 focus:ring-red-500/30 focus:border-red-600'
          : 'border-slate-200'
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
          ? 'border-red-500 focus:ring-red-500/30 focus:border-red-600'
          : 'border-slate-200'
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
        className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-emerald-200/90"
      >
        {label}
        {required && (
          <span className="text-orange-600 dark:text-orange-400 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500 dark:text-emerald-200/60">{hint}</p>
      ) : null}
    </div>
  );
};
