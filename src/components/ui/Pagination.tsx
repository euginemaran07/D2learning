import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  visibleCount: number;
  onPageChange: (page: number) => void;
  label?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  total,
  visibleCount,
  onPageChange,
  label = 'items',
}) => {
  if (total === 0) return null;

  return (
    <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-subtle)]">
      <p className="text-xs text-[var(--text-muted)] tabular-nums">
        Showing <strong className="text-[var(--text-primary)]">{visibleCount}</strong> of{' '}
        <strong className="text-[var(--text-primary)]">{total}</strong> {label}
      </p>

      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          aria-label="Previous page"
          className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tint)] flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={page === p ? 'page' : undefined}
            className={`w-11 h-11 sm:w-9 sm:h-9 rounded-xl font-bold text-xs tabular-nums transition-colors ${
              page === p
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-tint)]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          aria-label="Next page"
          className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tint)] flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
