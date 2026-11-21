import { getCategory, getStatus } from './constants.js'

const DATE_FMT = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const DATETIME_FMT = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const toDate = (value) => (value instanceof Date ? value : new Date(value))

export function formatDate(value) {
  if (!value) return '—'
  const d = toDate(value)
  if (Number.isNaN(d.getTime())) return '—'
  return DATE_FMT.format(d)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = toDate(value)
  if (Number.isNaN(d.getTime())) return '—'
  return DATETIME_FMT.format(d)
}

export function timeAgo(value) {
  if (!value) return '—'
  const d = toDate(value)
  if (Number.isNaN(d.getTime())) return '—'
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000)
  if (seconds < 45) return 'just now'
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, secs] of units) {
    const count = Math.floor(seconds / secs)
    if (count >= 1) return `${count} ${unit}${count > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export function formatNumber(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0'
  return new Intl.NumberFormat('en-IN').format(n)
}

export function formatPercent(value, digits = 0) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0%'
  return `${n.toFixed(digits)}%`
}

export function formatCoordinate(value, axis) {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  const dir = axis === 'lat' ? (n >= 0 ? 'N' : 'S') : n >= 0 ? 'E' : 'W'
  return `${Math.abs(n).toFixed(4)}° ${dir}`
}

export function daysBetween(from, to = new Date()) {
  const a = toDate(from)
  const b = toDate(to)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0
  return Math.max(0, Math.round((b - a) / 86400000))
}

export function hoursBetween(from, to = new Date()) {
  const a = toDate(from)
  const b = toDate(to)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0
  return Math.max(0, (b - a) / 3600000)
}

export function formatDuration(hours) {
  const h = Number(hours)
  if (Number.isNaN(h) || h <= 0) return '—'
  if (h < 24) return `${h.toFixed(1)} hrs`
  const days = h / 24
  if (days < 30) return `${days.toFixed(1)} days`
  return `${(days / 30).toFixed(1)} months`
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function categoryLabel(value) {
  return getCategory(value).short
}

export function statusLabel(value) {
  return getStatus(value).label
}

export function truncate(text, max = 90) {
  const s = String(text || '')
  return s.length > max ? `${s.slice(0, max - 1)}…` : s
}

export function monthKey(value) {
  const d = toDate(value)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(key) {
  const [year, month] = key.split('-')
  const d = new Date(Number(year), Number(month) - 1, 1)
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}
