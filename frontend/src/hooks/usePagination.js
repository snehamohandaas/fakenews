/** Generic client-side pagination over an in-memory array. */

import { useCallback, useMemo, useState } from 'react';

/**
 * Slice `items` into pages and track the current one.
 *
 * @template T
 * @param {T[]} items Full collection to paginate.
 * @param {number} pageSize Items per page; must be greater than zero.
 * @returns {{
 *   page: number,
 *   totalPages: number,
 *   pageItems: T[],
 *   goToPage: (page: number) => void,
 *   next: () => void,
 *   previous: () => void,
 *   isFirstPage: boolean,
 *   isLastPage: boolean,
 * }}
 */
export default function usePagination(items, pageSize) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const goToPage = useCallback(
    (target) => setPage(Math.min(Math.max(target, 1), totalPages)),
    [totalPages],
  );

  const next = useCallback(() => goToPage(page + 1), [goToPage, page]);
  const previous = useCallback(() => goToPage(page - 1), [goToPage, page]);

  return {
    page,
    totalPages,
    pageItems,
    goToPage,
    next,
    previous,
    isFirstPage: page === 1,
    isLastPage: page === totalPages,
  };
}
