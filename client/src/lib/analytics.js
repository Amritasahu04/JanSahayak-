import { monthKey, monthLabel, hoursBetween } from './formatters.js'
import { ACTIVE_STATUSES, CATEGORIES } from './constants.js'

export function countBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item)
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
}

export function summarize(complaints = []) {
  const byStatus = countBy(complaints, (c) => c.status)
  const byCategory = countBy(complaints, (c) => c.category)
  const total = complaints.length
  const resolved = byStatus.resolved || 0
  const rejected = byStatus.rejected || 0
  const active = ACTIVE_STATUSES.reduce((sum, s) => sum + (byStatus[s] || 0), 0)

  const resolvedItems = complaints.filter((c) => c.status === 'resolved')
  const avgResolutionHours = resolvedItems.length
    ? resolvedItems.reduce((sum, c) => sum + hoursBetween(c.createdAt, c.updatedAt), 0) /
      resolvedItems.length
    : 0

  const resolutionRate = total ? (resolved / total) * 100 : 0

  return {
    total,
    byStatus,
    byCategory,
    active,
    resolved,
    rejected,
    submitted: byStatus.submitted || 0,
    acknowledged: byStatus.acknowledged || 0,
    inProgress: byStatus.in_progress || 0,
    resolutionRate,
    avgResolutionHours,
  }
}

/** Last `months` buckets of created vs resolved complaints. */
export function trendSeries(complaints = [], months = 6) {
  const buckets = []
  const now = new Date()
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-IN', { month: 'short' }),
      created: 0,
      resolved: 0,
    })
  }
  const index = Object.fromEntries(buckets.map((b, i) => [b.key, i]))

  complaints.forEach((c) => {
    const createdIdx = index[monthKey(c.createdAt)]
    if (createdIdx !== undefined) buckets[createdIdx].created += 1
    if (c.status === 'resolved') {
      const resolvedIdx = index[monthKey(c.updatedAt)]
      if (resolvedIdx !== undefined) buckets[resolvedIdx].resolved += 1
    }
  })

  return buckets.map(({ label, created, resolved }) => ({ label, created, resolved }))
}

export function categoryDistribution(complaints = []) {
  const counts = countBy(complaints, (c) => c.category)
  return CATEGORIES.map((cat) => ({
    name: cat.short,
    value: counts[cat.value] || 0,
    category: cat.value,
  })).filter((row) => row.value > 0)
}

export function statusDistribution(complaints = []) {
  const summary = summarize(complaints)
  return [
    { status: 'submitted', label: 'Submitted', value: summary.submitted },
    { status: 'acknowledged', label: 'Acknowledged', value: summary.acknowledged },
    { status: 'in_progress', label: 'In Progress', value: summary.inProgress },
    { status: 'resolved', label: 'Resolved', value: summary.resolved },
    { status: 'rejected', label: 'Rejected', value: summary.rejected },
  ]
}

export function departmentPerformance(complaints = [], departments = []) {
  const nameById = Object.fromEntries(departments.map((d) => [d.id, d.name]))
  const buckets = {}

  departments.forEach((d) => {
    buckets[d.id] = { id: d.id, name: d.name, assigned: 0, resolved: 0 }
  })
  buckets.unassigned = { id: 'unassigned', name: 'Unassigned', assigned: 0, resolved: 0 }

  complaints.forEach((c) => {
    const key = c.assignedDepartmentId && buckets[c.assignedDepartmentId]
      ? c.assignedDepartmentId
      : 'unassigned'
    buckets[key].assigned += 1
    if (c.status === 'resolved') buckets[key].resolved += 1
  })

  return Object.values(buckets)
    .filter((b) => b.assigned > 0 || b.id !== 'unassigned')
    .map((b) => ({
      ...b,
      resolutionRate: b.assigned ? Math.round((b.resolved / b.assigned) * 100) : 0,
      label: nameById[b.id] || b.name,
    }))
    .sort((a, b) => b.assigned - a.assigned)
}

export function areaInsights(complaints = []) {
  const buckets = {}
  complaints.forEach((c) => {
    const area = c.location?.area?.trim() || 'Unknown area'
    if (!buckets[area]) {
      buckets[area] = { area, total: 0, resolved: 0, active: 0, categories: {} }
    }
    const b = buckets[area]
    b.total += 1
    if (c.status === 'resolved') b.resolved += 1
    if (ACTIVE_STATUSES.includes(c.status)) b.active += 1
    b.categories[c.category] = (b.categories[c.category] || 0) + 1
  })

  return Object.values(buckets)
    .map((b) => {
      const top = Object.entries(b.categories).sort((a, z) => z[1] - a[1])[0]
      return {
        ...b,
        topCategory: top ? top[0] : null,
        topCategoryCount: top ? top[1] : 0,
        resolutionRate: b.total ? Math.round((b.resolved / b.total) * 100) : 0,
      }
    })
    .sort((a, b) => b.total - a.total)
}

/** Daily volume for the last `days` days, plus hour-of-day distribution. */
export function dailyVolume(complaints = [], days = 14) {
  const buckets = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    buckets.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      count: 0,
    })
  }
  const index = Object.fromEntries(buckets.map((b, i) => [b.key, i]))
  complaints.forEach((c) => {
    const key = new Date(c.createdAt).toISOString().slice(0, 10)
    if (index[key] !== undefined) buckets[index[key]].count += 1
  })
  return buckets
}

export function monthLabelFromKey(key) {
  return monthLabel(key)
}
