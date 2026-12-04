import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Pagination } from './Pagination';

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface TableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  rowKey: (row: T) => string;
  emptyState?: React.ReactNode;
  page?: number;
  totalPages?: number;
  total?: number;
  onPageChange?: (page: number) => void;
}

export function Table<T>({
  data,
  columns,
  rowKey,
  emptyState,
  page = 1,
  totalPages = 1,
  total,
  onPageChange,
}: TableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    const extract = col.sortValue;
    return [...data].sort((a, b) => {
      const av = extract(a);
      const bv = extract(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, columns, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className="space-y-4">
      {/* Mobile stacked cards */}
      <div className="sm:hidden space-y-3">
        {sortedData.map((row) => (
          <div
            key={rowKey(row)}
            className="rounded-2xl border border-[#E8EDF3] dark:border-slate-700 bg-white dark:bg-[#111c3a] p-4 space-y-2.5 shadow-xs"
          >
            {columns.map((col) => (
              <div
                key={col.key}
                className="flex items-start justify-between gap-3 text-xs border-b border-slate-100 dark:border-slate-800 last:border-b-0 pb-2 last:pb-0"
              >
                <span className="font-bold uppercase tracking-wider text-slate-400 shrink-0">
                  {col.header}
                </span>
                <div className="text-right text-[#172347] dark:text-slate-100 font-medium">
                  {col.render(row)}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Desktop / Tablet sticky-header table */}
      <div className="hidden sm:block overflow-x-auto max-h-[640px] rounded-2xl border border-[#E8EDF3] dark:border-slate-700 bg-white dark:bg-[#111c3a]">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-[#F8FAFC] dark:bg-[#0F1B3D]">
            <tr className="border-b border-[#E8EDF3] dark:border-slate-700">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 whitespace-nowrap ${col.className ?? ''}`}
                >
                  {col.sortable && col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1.5 hover:text-[#172347] dark:hover:text-white"
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-50" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EDF3] dark:divide-slate-800">
            {sortedData.map((row) => (
              <tr
                key={rowKey(row)}
                className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-slate-700 dark:text-slate-200 align-middle ${col.className ?? ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onPageChange && total !== undefined && totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          visibleCount={data.length}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
