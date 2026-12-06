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
  navy: 'border-l-4 border-l-[var(--accent-primary)]',
  blue: 'border-l-4 border-l-[var(--accent-secondary)]',
  amber: 'border-l-4 border-l-[var(--accent-highlight)]',
  coral: 'border-l-4 border-l-[var(--accent-primary)]',
  green: 'border-l-4 border-l-[var(--accent-secondary)]',
  purple: 'border-l-4 border-l-[var(--accent-soft)]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  valueClassName = 'text-[var(--text-primary)]',
  icon,
  footerLeft,
  footerRightLabel,
  footerRightTo,
  onFooterClick,
  footerTag,
  leftAccentColor,
}) => (
  <div
    className={`rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[var(--shadow-card)] flex flex-col justify-between gap-4 ${
      leftAccentColor ? ACCENT_BORDER[leftAccentColor] : ''
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </p>
        <p
          className={`text-3xl sm:text-[34px] leading-tight font-bold mt-1.5 tabular-nums ${valueClassName}`}
        >
          {value}
        </p>
      </div>
      <div className="w-11 h-11 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>

    {(footerLeft || footerRightLabel || footerTag) && (
      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
        <span className="text-[var(--text-muted)] font-medium truncate">{footerLeft}</span>

        {footerRightTo && footerRightLabel ? (
          <Link
            to={footerRightTo}
            className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:text-[var(--accent-secondary)] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : onFooterClick && footerRightLabel ? (
          <button
            type="button"
            onClick={onFooterClick}
            className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:text-[var(--accent-secondary)] shrink-0"
          >
            <span>{footerRightLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : footerTag ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-tint)] border border-[var(--border-default)] text-[var(--text-primary)] shrink-0">
            {footerTag}
          </span>
        ) : null}
      </div>
    )}
  </div>
);
