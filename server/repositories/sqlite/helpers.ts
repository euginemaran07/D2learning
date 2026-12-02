import type { PaginationMeta } from '../../../shared/types/domain';

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  return {
    page: Math.min(Math.max(1, page), totalPages),
    limit: safeLimit,
    total,
    totalPages,
  };
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function buildWhereClause(
  conditions: string[],
  params: unknown[]
): { whereSql: string; params: unknown[] } {
  if (conditions.length === 0) {
    return { whereSql: '', params: [] };
  }
  return {
    whereSql: `WHERE ${conditions.join(' AND ')}`,
    params,
  };
}
