import { useCallback, useEffect, useState } from 'react'
import { listComplaints } from '../api/complaintApi.js'
import { normalizeError } from '../api/client.js'

const MAX_PAGES = 10
const PAGE_LIMIT = 100

/**
 * Loads every complaint the current user may access (server paginates at 100)
 * so that search, sorting and pagination can be handled accurately client-side.
 */
export function useComplaints({ auto = true } = {}) {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(auto)
  const [error, setError] = useState(null)
  const [loadedAt, setLoadedAt] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const first = await listComplaints({ page: 1, limit: PAGE_LIMIT })
      const all = [...(first.complaints || [])]
      const pageCount = Math.min(Math.ceil((first.total || 0) / PAGE_LIMIT), MAX_PAGES)
      for (let page = 2; page <= pageCount; page += 1) {
        const res = await listComplaints({ page, limit: PAGE_LIMIT })
        all.push(...(res.complaints || []))
      }
      setComplaints(all)
      setLoadedAt(new Date())
    } catch (err) {
      const normalized = normalizeError(err)
      setError(normalized.message)
      setComplaints([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (auto) load()
  }, [auto, load])

  const addComplaint = useCallback((complaint) => {
    setComplaints((prev) => [complaint, ...prev])
  }, [])

  const replaceComplaint = useCallback((complaint) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaint.id ? { ...c, ...complaint } : c)),
    )
  }, [])

  return {
    complaints,
    loading,
    error,
    loadedAt,
    reload: load,
    setComplaints,
    addComplaint,
    replaceComplaint,
  }
}
