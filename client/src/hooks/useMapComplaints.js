import { useCallback, useEffect, useMemo, useState } from 'react'
import { listMapComplaints } from '../api/complaintApi.js'
import { normalizeError } from '../api/client.js'
import { useDebounce } from './useDebounce.js'

export function useMapComplaints(viewport, filters) {
  const { search, category, status, area, city } = filters
  const params = useMemo(() => viewport && {
    ...viewport, search: search.trim(), category, status, area, city,
  }, [viewport, search, category, status, area, city])
  const debounced = useDebounce(params, 250)
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState(null)
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision((value) => value + 1), [])

  useEffect(() => {
    if (!params || params !== debounced) return undefined
    const controller = new AbortController()
    const request = { params, revision }
    listMapComplaints(params, controller.signal).then((data) => {
      if (controller.signal.aborted) return
      setError(null)
      setSnapshot({ ...request, data })
    }).catch((err) => {
      if (controller.signal.aborted) return
      setError({ ...request, message: normalizeError(err).message })
    })
    return () => controller.abort()
  }, [params, debounced, revision])

  const errorMessage = error?.params === params && error?.revision === revision ? error.message : ''
  const current = snapshot && snapshot.params === params && snapshot.revision === revision
  return { data: snapshot?.data, error: errorMessage, loading: !current && !errorMessage, refresh }
}
