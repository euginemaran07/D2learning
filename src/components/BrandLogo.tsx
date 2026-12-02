import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  to?: string;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  to = '/',
  onClick,
}) => {
  const isDark = variant === 'dark';

  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2 sm:gap-3 group text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 rounded-lg min-h-11"
    >
      <div
        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center p-1 transition-transform duration-200 group-hover:scale-105 shrink-0 ${
          isDark
            ? 'bg-white/95 border border-emerald-200/30 shadow-sm'
            : 'bg-white dark:bg-emerald-950 border border-emerald-100/90 dark:border-emerald-800 shadow-xs'
        }`}
      >
        <img
          src="/media/d2_logo_icon-96.webp"
          alt="D2 Learning Root Academy Logo"
          width={44}
          height={44}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="flex flex-col">
        <span
          className={`text-[15px] sm:text-lg font-extrabold tracking-tight leading-none ${
            isDark ? 'text-white' : 'text-[#0a3826] dark:text-white'
          }`}
        >
          D2 LEARNING
        </span>
        <span
          className={`text-[9px] sm:text-[10px] font-bold tracking-[0.16em] sm:tracking-[0.22em] uppercase mt-1 ${
            isDark ? 'text-emerald-300' : 'text-[#05623e] dark:text-emerald-400'
          }`}
        >
          ROOT ACADEMY
        </span>
      </div>
    </Link>
  );
};
