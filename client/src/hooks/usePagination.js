import { useMemo, useState } from 'react'

/** Simple client-side pagination over an in-memory array. */
export function usePagination(items, pageSize = 10) {
  const [page, setPage] = useState(1)
  const total = items.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  const safePage = Math.min(page, pageCount)
  const start = (safePage - 1) * pageSize
  const pageItems = useMemo(() => items.slice(start, start + pageSize), [items, start, pageSize])

  return {
    page: safePage,
    pageCount,
    pageSize,
    total,
    start,
    end: Math.min(start + pageSize, total),
    pageItems,
    setPage,
    next: () => setPage((p) => Math.min(p + 1, pageCount)),
    prev: () => setPage((p) => Math.max(p - 1, 1)),
    reset: () => setPage(1),
  }
}
