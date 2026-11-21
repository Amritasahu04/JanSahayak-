import {
  CircleEllipsis,
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
  Zap,
  Clock,
  BellRing,
  Wrench,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const ROLES = Object.freeze({
  CITIZEN: 'citizen',
  ADMIN: 'admin',
})

/* ---------------------------------------------------------------- Categories */
export const CATEGORIES = Object.freeze([
  {
    value: 'roads',
    label: 'Roads & Potholes',
    short: 'Roads',
    icon: Construction,
    tone: 'amber',
    description: 'Potholes, broken roads, damaged footpaths and unsafe surfaces.',
  },
  {
    value: 'sanitation',
    label: 'Sanitation & Waste',
    short: 'Sanitation',
    icon: Trash2,
    tone: 'teal',
    description: 'Garbage collection, overflowing bins and public hygiene.',
  },
  {
    value: 'water',
    label: 'Water Supply',
    short: 'Water',
    icon: Droplets,
    tone: 'blue',
    description: 'Supply interruptions, leaks, contamination and low pressure.',
  },
  {
    value: 'electricity',
    label: 'Electricity',
    short: 'Electricity',
    icon: Zap,
    tone: 'amber',
    description: 'Power outages, exposed wiring and transformer faults.',
  },
  {
    value: 'drainage',
    label: 'Drainage & Sewage',
    short: 'Drainage',
    icon: Waves,
    tone: 'blue',
    description: 'Blocked drains, sewage overflow and waterlogging.',
  },
  {
    value: 'streetlights',
    label: 'Street Lights',
    short: 'Streetlights',
    icon: Lightbulb,
    tone: 'amber',
    description: 'Dark streets, faulty or flickering public lighting.',
  },
  {
    value: 'other',
    label: 'Other Civic Issue',
    short: 'Other',
    icon: CircleEllipsis,
    tone: 'slate',
    description: 'Any civic problem that does not fit the categories above.',
  },
])

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]))
export const getCategory = (value) => CATEGORY_MAP[value] || CATEGORY_MAP.other

/* ------------------------------------------------------------------ Statuses */
export const STATUSES = Object.freeze([
  { value: 'submitted', label: 'Submitted', icon: Clock, description: 'Received and awaiting review' },
  { value: 'acknowledged', label: 'Acknowledged', icon: BellRing, description: 'Verified by the civic team' },
  { value: 'in_progress', label: 'In Progress', icon: Wrench, description: 'Work is underway' },
  { value: 'resolved', label: 'Resolved', icon: CheckCircle2, description: 'Issue has been fixed' },
  { value: 'rejected', label: 'Rejected', icon: XCircle, description: 'Not actionable or invalid' },
])

const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]))
export const getStatus = (value) => STATUS_MAP[value] || STATUS_MAP.submitted

/** Mirrors server-side transition rules (constants/complaintStatuses.js). */
export const STATUS_TRANSITIONS = Object.freeze({
  submitted: ['acknowledged', 'rejected'],
  acknowledged: ['in_progress', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved: [],
  rejected: [],
})

export const nextStatuses = (status) => STATUS_TRANSITIONS[status] || []

/* ----------------------------------------------------------------- Priorities */
export const PRIORITIES = Object.freeze([
  { value: 'low', label: 'Low', tone: 'teal' },
  { value: 'normal', label: 'Normal', tone: 'blue' },
  { value: 'high', label: 'High', tone: 'amber' },
  { value: 'critical', label: 'Critical', tone: 'red' },
])

const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.value, p]))
export const getPriority = (value) => PRIORITY_MAP[value] || PRIORITY_MAP.normal

/* --------------------------------------------------------------- Status flow */
export const STATUS_FLOW_ORDER = ['submitted', 'acknowledged', 'in_progress', 'resolved']

export const ACTIVE_STATUSES = ['submitted', 'acknowledged', 'in_progress']

/* -------------------------------------------------------------- App defaults */
export const DEFAULT_MAP_CENTER = [20.5937, 78.9629] // India
export const DEFAULT_MAP_ZOOM = 12

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
]

export const PAGE_SIZE = 10

export const REPORT_SUBJECTS = [
  'General enquiry',
  'Report a civic issue',
  'Technical problem',
  'Feedback or suggestion',
  'Partnership / media',
]

export const DEMO_ACCOUNTS = {
  citizen: { email: 'citizen@demo.gov', password: 'citizen123' },
  admin: { email: 'admin@demo.gov', password: 'admin123' },
}
