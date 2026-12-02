import React from 'react';
import logoIcon from '../assets/images/d2_logo_icon.png';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  onClick,
}) => {
  const isDark = variant === 'dark';

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 group text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 rounded-lg"
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center p-0.5 transition-transform duration-200 group-hover:scale-105 ${
          isDark
            ? 'bg-white/95 border border-emerald-200/30 shadow-sm'
            : 'bg-white border border-emerald-100/90 shadow-xs'
        }`}
      >
        <img
          src={logoIcon}
          alt="D2 Learning Root Academy Logo"
          className="w-full h-full object-contain"
        />
      </div>
      <div className="flex flex-col">
        <span
          className={`text-lg sm:text-xl font-extrabold tracking-tight leading-none ${
            isDark ? 'text-white' : 'text-[#0a3826]'
          }`}
        >
          D2 LEARNING
        </span>
        <span
          className={`text-[10px] font-bold tracking-[0.22em] uppercase mt-1 ${
            isDark ? 'text-emerald-400' : 'text-[#05623e]'
          }`}
        >
          ROOT ACADEMY
        </span>
      </div>
    </button>
  );
};
