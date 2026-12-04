import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  valueClassName?: string;
  icon: React.ReactNode;
  footerLeft?: React.ReactNode;
  footerRightLabel?: string;
  footerRightTo?: string;
  onFooterClick?: () => void;
  footerTag?: string;
  leftAccentColor?: 'navy' | 'blue' | 'amber' | 'coral' | 'green' | 'purple';
}

const ACCENT_BORDER: Record<NonNullable<KpiCardProps['leftAccentColor']>, string> = {
  navy: 'border-l-4 border-l-[#172347]',
  blue: 'border-l-4 border-l-[#1A8CB0]',
  amber: 'border-l-4 border-l-[#FCD264]',
  coral: 'border-l-4 border-l-[#F26B3A]',
  green: 'border-l-4 border-l-[#1E9E6A]',
  purple: 'border-l-4 border-l-[#9333EA]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  valueClassName = 'text-[#172347] dark:text-white',
  icon,
  footerLeft,
  footerRightLabel,
  footerRightTo,
  onFooterClick,
  footerTag,
  leftAccentColor,
}) => (
  <div
    className={`rounded-3xl border border-[#E8EDF3] dark:border-slate-700/80 bg-white dark:bg-[#111c3a] p-5 shadow-[0_2px_14px_rgba(23,35,71,0.04)] flex flex-col justify-between gap-4 ${
      leftAccentColor ? ACCENT_BORDER[leftAccentColor] : ''
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p
          className={`text-3xl sm:text-[34px] leading-tight font-bold mt-1.5 tabular-nums ${valueClassName}`}
        >
          {value}
        </p>
      </div>
      <div className="w-11 h-11 rounded-2xl bg-[#EEF2F7] dark:bg-slate-800 text-[#172347] dark:text-[#FCD264] flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>

    {(footerLeft || footerRightLabel || footerTag) && (
      <div className="pt-3 border-t border-[#E8EDF3] dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
          {footerLeft}
        </span>

        {footerRightTo && footerRightLabel ? (
          <Link
            to={footerRightTo}
            className="inline-flex items-center gap-1 font-bold text-[#172347] dark:text-[#FCD264] hover:text-[#F26B3A] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : onFooterClick && footerRightLabel ? (
          <button
            type="button"
            onClick={onFooterClick}
            className="inline-flex items-center gap-1 font-bold text-[#172347] dark:text-[#FCD264] hover:text-[#F26B3A] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : footerTag ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2F7] text-[#172347] dark:bg-slate-800 dark:text-slate-200 shrink-0">
            {footerTag}
          </span>
        ) : null}
      </div>
    )}
  </div>
);
