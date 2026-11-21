import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { listComplaints } from '../api/complaintApi.js'
import { listDepartments } from '../api/departmentApi.js'
import { getReadNotificationIds, setReadNotificationIds } from '../lib/storage.js'
import { getStatus } from '../lib/constants.js'

export const NotificationContext = createContext(null)

function buildNotifications(complaints, departmentNames, user) {
  const items = []

  if (user) {
    items.push({
      id: `system:welcome:${user.id}`,
      type: 'system',
      title: 'Welcome to JanSahayak',
      body: `You are signed in as ${user.role}. Track civic complaints and their resolution here.`,
      createdAt: user.createdAt || new Date().toISOString(),
      complaintId: null,
    })
  }

  complaints.forEach((c) => {
    items.push({
      id: `submitted:${c.id}`,
      type: 'submitted',
      title: 'Complaint received',
      body: `“${c.title}” was recorded on the platform.`,
      status: 'submitted',
      complaintId: c.id,
      createdAt: c.createdAt,
    })

    if (c.status !== 'submitted') {
      const meta = getStatus(c.status)
      items.push({
        id: `status:${c.id}:${c.status}:${c.updatedAt || ''}`,
        type: 'status',
        title: `Status updated · ${meta.label}`,
        body: `“${c.title}” is now marked as ${meta.label.toLowerCase()}.`,
        status: c.status,
        complaintId: c.id,
        createdAt: c.updatedAt || c.createdAt,
      })
    }

    if (c.assignedDepartmentId) {
      const deptName = departmentNames[c.assignedDepartmentId] || 'a department'
      items.push({
        id: `assignment:${c.id}:${c.assignedDepartmentId}`,
        type: 'assignment',
        title: 'Assigned to department',
        body: `“${c.title}” was routed to ${deptName}.`,
        status: c.status,
        complaintId: c.id,
        createdAt: c.updatedAt || c.createdAt,
      })
    }
  })

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function NotificationProvider({ children }) {
  const { isAuthenticated, user } = useAuth()
  const [items, setItems] = useState([])
  const [readIds, setReadIds] = useState(() => new Set(getReadNotificationIds()))
  const [loading, setLoading] = useState(false)

  const persistRead = useCallback((nextSet) => {
    setReadIds(nextSet)
    setReadNotificationIds([...nextSet])
  }, [])

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([])
      return
    }
    setLoading(true)
    try {
      const [listResult, departments] = await Promise.all([
        listComplaints({ page: 1, limit: 100 }),
        listDepartments().catch(() => []),
      ])
      const departmentNames = Object.fromEntries(
        (departments || []).map((d) => [d.id, d.name]),
      )
      setItems(buildNotifications(listResult.complaints || [], departmentNames, user))
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, user])

  useEffect(() => {
    refresh()
  }, [refresh])

  const markRead = useCallback(
    (id) => {
      const next = new Set(readIds)
      next.add(id)
      persistRead(next)
    },
    [readIds, persistRead],
  )

  const markUnread = useCallback(
    (id) => {
      const next = new Set(readIds)
      next.delete(id)
      persistRead(next)
    },
    [readIds, persistRead],
  )

  const markAllRead = useCallback(() => {
    persistRead(new Set(items.map((n) => n.id)))
  }, [items, persistRead])

  const enriched = useMemo(
    () => items.map((n) => ({ ...n, read: readIds.has(n.id) })),
    [items, readIds],
  )

  const value = useMemo(
    () => ({
      notifications: enriched,
      unreadCount: enriched.filter((n) => !n.read).length,
      loading,
      markRead,
      markUnread,
      markAllRead,
      refresh,
    }),
    [enriched, loading, markRead, markUnread, markAllRead, refresh],
  )

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  )
}
