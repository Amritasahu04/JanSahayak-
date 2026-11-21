import { getCategory, getPriority, getStatus } from '../../lib/constants.js'

export function Badge({ tone = 'neutral', dot = false, solid = false, outline = false, className = '', children }) {
  const classes = [
    'badge',
    `badge--${tone}`,
    solid ? 'badge--solid' : '',
    outline ? 'badge--outline' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <span className={classes}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

export function StatusChip({ status, className = '' }) {
  const meta = getStatus(status)
  return (
    <span className={`status-chip status-chip--${status} ${className}`}>
      <span className="status-chip__dot" aria-hidden="true" />
      {meta.label}
    </span>
  )
}

export function PriorityBadge({ priority, className = '' }) {
  const meta = getPriority(priority)
  const toneMap = { low: 'teal', normal: 'blue', high: 'amber', critical: 'red' }
  return (
    <Badge tone={toneMap[meta.value]} className={className} dot>
      {meta.label}
    </Badge>
  )
}

export function CategoryBadge({ category, withLabel = true, className = '' }) {
  const meta = getCategory(category)
  const toneMap = { amber: 'amber', teal: 'teal', blue: 'blue', slate: 'slate' }
  const Icon = meta.icon
  return (
    <span className={`badge badge--${toneMap[meta.tone] || 'slate'} ${className}`}>
      <Icon size={13} aria-hidden="true" />
      {withLabel ? meta.short : null}
    </span>
  )
}

export function Tag({ children, className = '' }) {
  return <span className={`tag ${className}`}>{children}</span>
}
