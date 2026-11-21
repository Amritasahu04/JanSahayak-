import { Link } from 'react-router-dom'
import { MapPin, Building2, Clock, Hash } from 'lucide-react'
import { getCategory } from '../../lib/constants.js'
import { StatusChip, PriorityBadge } from '../ui/Badge.jsx'
import { timeAgo } from '../../lib/formatters.js'

const TONE_TILE = { amber: 'amber', teal: 'teal', blue: 'blue', slate: 'blue' }

/** Compact, link-able complaint summary used across citizen + admin lists. */
export function ComplaintCard({ complaint, to, actions, departmentName, className = '' }) {
  const category = getCategory(complaint.category)
  const Icon = category.icon

  return (
    <article className={`card card--hover complaint-card ${className}`}>
      <div className="complaint-card__head">
        <span className={`icon-tile icon-tile--${TONE_TILE[category.tone] || 'blue'}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row gap-2 wrap mb-2">
            <StatusChip status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
            <span className="badge badge--outline">{category.short}</span>
          </div>
          {to ? (
            <Link to={to} className="complaint-card__title">
              {complaint.title}
            </Link>
          ) : (
            <span className="complaint-card__title">{complaint.title}</span>
          )}
          <p className="complaint-card__desc clamp-2">{complaint.description}</p>
        </div>
        {actions && <div className="row gap-1">{actions}</div>}
      </div>

      <div className="complaint-card__meta">
        <span className="meta">
          <MapPin size={14} aria-hidden="true" />
          {complaint.location?.area}
          {complaint.location?.city ? `, ${complaint.location.city}` : ''}
        </span>
        {departmentName && (
          <span className="meta">
            <Building2 size={14} aria-hidden="true" />
            {departmentName}
          </span>
        )}
        <span className="meta">
          <Clock size={14} aria-hidden="true" />
          {timeAgo(complaint.createdAt)}
        </span>
        <span className="meta mono">
          <Hash size={13} aria-hidden="true" />
          {String(complaint.id).slice(-6).toUpperCase()}
        </span>
      </div>
    </article>
  )
}

export default ComplaintCard
