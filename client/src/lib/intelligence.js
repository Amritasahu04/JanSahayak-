import { CATEGORIES, ACTIVE_STATUSES } from './constants.js'
import { daysBetween } from './formatters.js'

/* ------------------------------------------------------------------ Text utils */
const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'to', 'of', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'this', 'that',
  'it', 'as', 'has', 'have', 'had', 'not', 'no', 'near', 'very', 'there', 'here',
  'my', 'our', 'we', 'i', 'you', 'they', 'he', 'she', 'its', 'also', 'since',
])

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
}

function jaccard(aTokens, bTokens) {
  const a = new Set(aTokens)
  const b = new Set(bTokens)
  if (!a.size || !b.size) return 0
  let intersection = 0
  a.forEach((t) => {
    if (b.has(t)) intersection += 1
  })
  const union = new Set([...a, ...b]).size
  return intersection / union
}

function haversineKm(a, b) {
  if (
    a?.latitude == null || a?.longitude == null ||
    b?.latitude == null || b?.longitude == null
  ) {
    return Infinity
  }
  const R = 6371
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180
  const lat1 = (a.latitude * Math.PI) / 180
  const lat2 = (b.latitude * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/* ------------------------------------------------------- Duplicate detection */
export function similarityScore(a, b) {
  const textScore = jaccard(
    tokenize(`${a.title} ${a.description}`),
    tokenize(`${b.title} ${b.description}`),
  )
  const sameCategory = a.category === b.category ? 1 : 0
  const distanceKm = haversineKm(a.location, b.location)
  const proximity = distanceKm <= 0.3 ? 1 : distanceKm >= 3 ? 0 : 1 - distanceKm / 3
  const titleScore = jaccard(tokenize(a.title), tokenize(b.title))

  const score =
    textScore * 0.42 + titleScore * 0.18 + sameCategory * 0.2 + proximity * 0.2

  const reasons = []
  if (textScore > 0.22) reasons.push('Similar description wording')
  if (titleScore > 0.3) reasons.push('Matching title keywords')
  if (sameCategory) reasons.push('Same category')
  if (distanceKm <= 0.3) reasons.push('Within 300 m')
  else if (distanceKm < 3) reasons.push(`About ${distanceKm.toFixed(1)} km apart`)

  return { score: Math.min(1, score), distanceKm, reasons }
}

export function findDuplicates(target, complaints = [], limit = 4) {
  if (!target) return []
  return complaints
    .filter((c) => c.id !== target.id)
    .map((c) => ({ complaint: c, ...similarityScore(target, c) }))
    .filter((m) => m.score > 0.3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

/* ------------------------------------------------------ Category suggestion */
const CATEGORY_KEYWORDS = {
  roads: ['pothole', 'road', 'pavement', 'footpath', 'asphalt', 'crater', 'speedbreaker', 'highway', 'street', 'tar'],
  sanitation: ['garbage', 'waste', 'trash', 'dump', 'litter', 'bin', 'sanitation', 'sweeping', 'smell', 'rotting'],
  water: ['water', 'supply', 'pipe', 'leak', 'tap', 'borewell', 'contaminated', 'drinking', 'pressure', 'tanker'],
  electricity: ['electricity', 'power', 'outage', 'transformer', 'wire', 'shock', 'meter', 'voltage', 'blackout', 'sparking'],
  drainage: ['drain', 'drainage', 'sewage', 'sewer', 'flood', 'waterlogging', 'manhole', 'overflow', 'stagnant'],
  streetlights: ['streetlight', 'street', 'light', 'lamp', 'dark', 'pole', 'bulb', 'lighting', 'flicker'],
  other: [],
}

export function suggestCategory(text = '') {
  const tokens = tokenize(text)
  if (!tokens.length) return { category: 'other', confidence: 0, keywords: [] }

  const scores = CATEGORIES.map((cat) => {
    const keywords = CATEGORY_KEYWORDS[cat.value] || []
    const hits = keywords.filter((k) => tokens.includes(k))
    return { category: cat.value, hits: hits.length, keywords: hits }
  })

  const best = scores
    .filter((s) => s.category !== 'other')
    .sort((a, b) => b.hits - a.hits)[0]

  if (!best || best.hits === 0) {
    return { category: 'other', confidence: 0.25, keywords: [] }
  }

  const totalHits = scores.reduce((sum, s) => sum + s.hits, 0) || 1
  const confidence = Math.min(0.96, 0.45 + (best.hits / totalHits) * 0.55)
  return { category: best.category, confidence, keywords: best.keywords }
}

/* -------------------------------------------------------- Severity & priority */
const CATEGORY_SEVERITY = {
  roads: 62,
  sanitation: 55,
  water: 68,
  electricity: 74,
  drainage: 70,
  streetlights: 44,
  other: 42,
}

const URGENT_TERMS = [
  { term: 'accident', weight: 16 },
  { term: 'danger', weight: 15 },
  { term: 'hazard', weight: 15 },
  { term: 'injur', weight: 16 },
  { term: 'child', weight: 12 },
  { term: 'school', weight: 12 },
  { term: 'hospital', weight: 13 },
  { term: 'fire', weight: 16 },
  { term: 'collapse', weight: 15 },
  { term: 'shock', weight: 14 },
  { term: 'exposed', weight: 13 },
  { term: 'flood', weight: 12 },
  { term: 'sewage', weight: 10 },
  { term: 'emergency', weight: 15 },
  { term: 'urgent', weight: 10 },
  { term: 'overflow', weight: 8 },
  { term: 'blocked', weight: 7 },
]

export function severityScore(complaint) {
  const base = CATEGORY_SEVERITY[complaint.category] ?? 45
  const text = `${complaint.title} ${complaint.description}`.toLowerCase()

  const matched = URGENT_TERMS.filter((u) => text.includes(u.term))
  const keywordBoost = Math.min(24, matched.reduce((sum, u) => sum + u.weight, 0))

  const ageDays = daysBetween(complaint.createdAt)
  const ageBoost = Math.min(14, ageDays * 0.6)

  const score = Math.max(0, Math.min(100, Math.round(base * 0.62 + keywordBoost + ageBoost)))
  const level = score >= 78 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'medium' : 'low'

  const factors = [
    { label: 'Category risk', value: base },
    { label: 'Urgency signals', value: keywordBoost, terms: matched.map((m) => m.term) },
    { label: 'Age on platform', value: Math.round(ageBoost), days: ageDays },
  ]

  return { score, level, factors }
}

export function priorityRecommendation(complaint) {
  const severity = severityScore(complaint)
  const active = ACTIVE_STATUSES.includes(complaint.status)
  const ageDays = daysBetween(complaint.createdAt)
  const ageBoost = Math.min(18, ageDays * 0.7)

  let score = severity.score * 0.8 + ageBoost
  if (!active) score *= 0.35
  score = Math.max(0, Math.min(100, Math.round(score)))

  const priority = score >= 80 ? 'critical' : score >= 62 ? 'high' : score >= 40 ? 'normal' : 'low'
  const reasons = []
  if (severity.level === 'critical' || severity.level === 'high') {
    reasons.push(`High severity signal (${severity.score}/100)`)
  }
  if (ageDays >= 7) reasons.push(`Open for ${ageDays} days`)
  if (complaint.assignedDepartmentId) reasons.push('Already assigned to a department')
  else if (active) reasons.push('Awaiting department assignment')
  if (!active) reasons.push('Complaint is closed')

  return { priority, score, severity, reasons }
}

/* ------------------------------------------------------ Recurring detection */
export function detectRecurring(complaints = [], minCount = 2) {
  const groups = {}
  complaints.forEach((c) => {
    const area = c.location?.area?.trim() || 'Unknown area'
    const key = `${area}::${c.category}`
    if (!groups[key]) {
      groups[key] = {
        key,
        area,
        category: c.category,
        count: 0,
        active: 0,
        resolved: 0,
        complaintIds: [],
        lastReported: c.createdAt,
      }
    }
    const g = groups[key]
    g.count += 1
    g.complaintIds.push(c.id)
    if (ACTIVE_STATUSES.includes(c.status)) g.active += 1
    if (c.status === 'resolved') g.resolved += 1
    if (new Date(c.createdAt) > new Date(g.lastReported)) g.lastReported = c.createdAt
  })

  return Object.values(groups)
    .filter((g) => g.count >= minCount)
    .map((g) => ({
      ...g,
      resolvedRate: g.count ? Math.round((g.resolved / g.count) * 100) : 0,
      intensity: g.count >= 6 ? 'high' : g.count >= 4 ? 'medium' : 'low',
    }))
    .sort((a, b) => b.count - a.count)
}

/* ------------------------------------------------------------- Insights */
export function buildInsights(complaints = []) {
  const total = complaints.length
  if (!total) return []

  const insights = []
  const recurring = detectRecurring(complaints)
  const hotspots = recurring.slice(0, 3)

  if (hotspots.length) {
    insights.push({
      tone: 'warn',
      title: 'Recurring hotspots detected',
      body: `${hotspots.length} area-category pairs repeat. "${hotspots[0].area}" has ${hotspots[0].count} reports of the same category.`,
    })
  }

  const aging = complaints.filter(
    (c) => ACTIVE_STATUSES.includes(c.status) && daysBetween(c.createdAt) >= 14,
  )
  if (aging.length) {
    insights.push({
      tone: 'error',
      title: 'Aging unresolved complaints',
      body: `${aging.length} complaint(s) have been open for 14+ days and may breach service expectations.`,
    })
  }

  const unassigned = complaints.filter(
    (c) => ACTIVE_STATUSES.includes(c.status) && !c.assignedDepartmentId,
  )
  if (unassigned.length) {
    insights.push({
      tone: 'info',
      title: 'Awaiting department assignment',
      body: `${unassigned.length} active complaint(s) still need a department owner.`,
    })
  }

  const scored = complaints.map((c) => ({ c, p: priorityRecommendation(c) }))
  const critical = scored.filter((s) => s.p.priority === 'critical')
  if (critical.length) {
    insights.push({
      tone: 'error',
      title: 'Critical priority items',
      body: `${critical.length} complaint(s) score in the critical band and should be triaged first.`,
    })
  }

  const resolved = complaints.filter((c) => c.status === 'resolved').length
  if (total >= 5) {
    insights.push({
      tone: 'success',
      title: 'Resolution progress',
      body: `${Math.round((resolved / total) * 100)}% of tracked complaints are resolved in this dataset.`,
    })
  }

  return insights
}
