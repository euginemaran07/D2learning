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
  navy: 'border-l-4 border-l-[#063a23]',
  blue: 'border-l-4 border-l-teal-700',
  amber: 'border-l-4 border-l-amber-400',
  coral: 'border-l-4 border-l-[#ea580c]',
  green: 'border-l-4 border-l-emerald-600',
  purple: 'border-l-4 border-l-purple-600',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  valueClassName = 'text-slate-900 dark:text-white',
  icon,
  footerLeft,
  footerRightLabel,
  footerRightTo,
  onFooterClick,
  footerTag,
  leftAccentColor,
}) => (
  <div
    className={`rounded-3xl border border-slate-200/90 dark:border-emerald-900 bg-white dark:bg-[#071e15] p-5 shadow-[0_2px_14px_rgba(6,58,35,0.04)] flex flex-col justify-between gap-4 ${
      leftAccentColor ? ACCENT_BORDER[leftAccentColor] : ''
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/70">
          {label}
        </p>
        <p
          className={`text-3xl sm:text-[34px] leading-tight font-bold mt-1.5 tabular-nums ${valueClassName}`}
        >
          {value}
        </p>
      </div>
      <div className="w-11 h-11 rounded-2xl bg-[#f0faf5] dark:bg-[#082419] text-[#0c462e] dark:text-amber-300 flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>

    {(footerLeft || footerRightLabel || footerTag) && (
      <div className="pt-3 border-t border-slate-100 dark:border-emerald-900 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-emerald-200/70 font-medium truncate">
          {footerLeft}
        </span>

        {footerRightTo && footerRightLabel ? (
          <Link
            to={footerRightTo}
            className="inline-flex items-center gap-1 font-bold text-[#0c462e] dark:text-amber-300 hover:text-[#c2410c] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : onFooterClick && footerRightLabel ? (
          <button
            type="button"
            onClick={onFooterClick}
            className="inline-flex items-center gap-1 font-bold text-[#0c462e] dark:text-amber-300 hover:text-[#c2410c] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : footerTag ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#f0faf5] text-[#0c462e] dark:bg-[#082419] dark:text-emerald-100 shrink-0">
            {footerTag}
          </span>
        ) : null}
      </div>
    )}
  </div>
);
