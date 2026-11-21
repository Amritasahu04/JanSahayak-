import { ClipboardList, CheckCircle2, AlertCircle, Percent, Activity } from 'lucide-react'
import { formatPercent, formatNumber } from '../../../lib/formatters.js'

function Stat({ icon: Icon, value, label, tone }) {
  return (
    <div className={`explore-stat explore-stat--${tone}`}>
      <span className="explore-stat__icon">
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="explore-stat__body">
        <span className="explore-stat__value">{formatNumber(value)}</span>
        <span className="explore-stat__label">{label}</span>
      </div>
    </div>
  )
}

export function ExploreStats({ summary }) {
  return (
    <div className="explore-stats">
      <Stat icon={ClipboardList} value={summary.total} label="Complaints" tone="blue" />
      <Stat icon={CheckCircle2} value={summary.resolved} label="Resolved" tone="teal" />
      <Stat icon={AlertCircle} value={summary.active} label="Unresolved" tone="amber" />
      <Stat icon={Percent} value={formatPercent(summary.resolutionRate)} label="Resolution" tone="blue" />
    </div>
  )
}

export function ExploreLegend({ colorBy }) {
  const items =
    colorBy === 'category'
      ? [
          { label: 'Roads', color: '#f59e0b' },
          { label: 'Sanitation', color: '#14b8a6' },
          { label: 'Water', color: '#3b82f6' },
          { label: 'Electricity', color: '#eab308' },
          { label: 'Drainage', color: '#0ea5e9' },
          { label: 'Streetlights', color: '#f97316' },
          { label: 'Other', color: '#94a3b8' },
        ]
      : [
          { label: 'Submitted', color: '#64748b' },
          { label: 'Acknowledged', color: '#2563eb' },
          { label: 'In progress', color: '#d97706' },
          { label: 'Resolved', color: '#0d9488' },
          { label: 'Rejected', color: '#dc2626' },
        ]

  return (
    <div className="explore-legend">
      <div className="explore-legend__head">
        <Activity size={13} aria-hidden="true" /> Legend
      </div>
      <div className="explore-legend__items">
        {items.map((it) => (
          <div className="explore-legend__item" key={it.label}>
            <span className="explore-legend__swatch" style={{ background: it.color }} />
            {it.label}
          </div>
        ))}
      </div>
    </div>
  )
}
