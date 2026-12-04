import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'onChange'
> {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  ...props
}) => (
  <div className={`relative ${className}`}>
    <Search
      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
      aria-hidden="true"
    />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full min-h-11 rounded-xl border border-[#E8EDF3] dark:border-slate-700 bg-white dark:bg-[#111c3a] pl-10 pr-9 py-2 text-base md:text-sm text-[#172347] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#172347]/20 focus:border-[#172347]"
      {...props}
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#172347] dark:hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
);
