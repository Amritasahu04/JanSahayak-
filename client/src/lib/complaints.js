import { priorityRecommendation } from './intelligence.js'

const norm = (v) => String(v || '').toLowerCase()

export function matchesSearch(complaint, term) {
  if (!term) return true
  const q = norm(term).trim()
  if (!q) return true
  const haystack = [
    complaint.title,
    complaint.description,
    complaint.location?.area,
    complaint.location?.city,
    complaint.category,
    complaint.status,
    complaint.id,
  ]
    .filter(Boolean)
    .map(norm)
    .join(' ')
  return q.split(/\s+/).every((token) => haystack.includes(token))
}

export function filterAndSortComplaints(list = [], filters = {}) {
  const { search = '', status = '', category = '', departmentId = '', area = '', sort = 'newest' } = filters

  const filtered = list.filter((c) => {
    if (status && c.status !== status) return false
    if (category && c.category !== category) return false
    if (area && c.location?.area !== area) return false
    if (departmentId) {
      if (departmentId === 'unassigned') {
        if (c.assignedDepartmentId) return false
      } else if (c.assignedDepartmentId !== departmentId) {
        return false
      }
    }
    return matchesSearch(c, search)
  })

  const sorted = [...filtered]
  switch (sort) {
    case 'oldest':
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      break
    case 'updated':
      sorted.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      break
    case 'priority':
      sorted.sort(
        (a, b) =>
          priorityRecommendation(b).score - priorityRecommendation(a).score,
      )
      break
    default:
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  return sorted
}

export function uniqueAreas(list = []) {
  return [...new Set(list.map((c) => c.location?.area).filter(Boolean))].sort()
}
