import { useCallback, useEffect, useState } from 'react'
import {
  createDepartment as createDepartmentApi,
  listDepartments,
  updateDepartment as updateDepartmentApi,
} from '../api/departmentApi.js'
import { normalizeError } from '../api/client.js'

export function useDepartments({ auto = true } = {}) {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(auto)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listDepartments()
      setDepartments(result || [])
    } catch (err) {
      setError(normalizeError(err).message)
      setDepartments([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (auto) load()
  }, [auto, load])

  const createDepartment = useCallback(async (payload) => {
    const created = await createDepartmentApi(payload)
    setDepartments((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
    return created
  }, [])

  const updateDepartment = useCallback(async (id, payload) => {
    const updated = await updateDepartmentApi(id, payload)
    setDepartments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updated } : d)),
    )
    return updated
  }, [])

  return {
    departments,
    loading,
    error,
    reload: load,
    createDepartment,
    updateDepartment,
  }
}
