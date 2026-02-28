/**
 * usePagination Hook
 * Hook for managing paginated data lists
 */

import type { PaginationMeta, PaginationParams } from '@/lib/api';
import { useCallback, useState } from 'react';

export interface UsePaginationReturn {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  reset: () => void;
  params: PaginationParams;
  updateFromMeta: (meta: PaginationMeta) => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  totalPages: number;
  total: number;
}

export interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
}

export function usePagination(options: UsePaginationOptions = {}): UsePaginationReturn {
  const { initialPage = 1, initialLimit = 50 } = options;

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const nextPage = useCallback(() => {
    setPage((p) => Math.min(p + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((p) => Math.max(p - 1, 1));
  }, []);

  const reset = useCallback(() => {
    setPage(initialPage);
    setLimit(initialLimit);
    setTotalPages(1);
    setTotal(0);
  }, [initialPage, initialLimit]);

  const updateFromMeta = useCallback((meta: PaginationMeta) => {
    setTotalPages(meta.pages);
    setTotal(meta.total);
  }, []);

  return {
    page,
    limit,
    setPage,
    setLimit,
    nextPage,
    prevPage,
    reset,
    params: { page, limit },
    updateFromMeta,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    totalPages,
    total,
  };
}

export default usePagination;
