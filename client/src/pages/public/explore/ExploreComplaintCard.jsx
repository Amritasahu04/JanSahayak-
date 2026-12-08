import { Link } from 'react-router-dom'
import {
  X,
  MapPin,
  Calendar,
  Building2,
  Gauge,
  ArrowUpRight,
  User,
  Clock,
} from 'lucide-react'
import { CategoryBadge, PriorityBadge, StatusChip } from '../../../components/ui/Badge.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { getCategory } from '../../../lib/constants.js'
import { severityScore } from '../../../lib/intelligence.js'
import {
  formatDate,
  formatDateTime,
  formatCoordinate,
} from '../../../lib/formatters.js'

const LEVEL_TONE = { critical: 'red', high: 'amber', medium: 'blue', low: 'teal' }

export function ExploreComplaintCard({ complaint, isAdmin, onClose }) {
  if (!complaint) return null
  const sev = severityScore(complaint)
  const area = complaint.location?.area || 'Unknown area'
  const city = complaint.location?.city || ''
  const cat = getCategory(complaint.category)

  return (
    <div className="explore-card" role="dialog" aria-label="Complaint details">
      <div className="explore-card__head">
        <span className="explore-card__cat" style={{ background: cat.tone === 'amber' ? '#f59e0b' : cat.tone === 'teal' ? '#14b8a6' : cat.tone === 'blue' ? '#3b82f6' : '#94a3b8' }}>
          <cat.icon size={16} aria-hidden="true" />
        </span>
        <div className="grow" style={{ minWidth: 0 }}>
          <h3 className="explore-card__title ellipsis">{complaint.title}</h3>
          <span className="explore-card__sub">
            {cat.short} · {area}
          </span>
        </div>
        <button type="button" className="explore-card__close" onClick={onClose} aria-label="Close">
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="explore-card__body">
        <p className="explore-card__desc">{complaint.description}</p>

        <div className="row gap-2 wrap mt-2">
          <StatusChip status={complaint.status} />
          <CategoryBadge category={complaint.category} />
          {isAdmin && <PriorityBadge priority={complaint.priority} />}
        </div>

        <div className="explore-card__kv">
          <div className="explore-kv">
            <MapPin size={14} aria-hidden="true" />
            <span>
              {area}
              {city ? `, ${city}` : ''}
            </span>
          </div>
          <div className="explore-kv">
            <Calendar size={14} aria-hidden="true" />
            <span title={formatDateTime(complaint.createdAt)}>Reported {formatDate(complaint.createdAt)}</span>
          </div>
          <div className="explore-kv">
            <Clock size={14} aria-hidden="true" />
            <span>Updated {formatDate(complaint.updatedAt)}</span>
          </div>
          {complaint.location?.latitude != null && (
            <div className="explore-kv">
              <MapPin size={14} aria-hidden="true" />
              <span className="tabular">
                {formatCoordinate(complaint.location.latitude, 'lat')},{' '}
                {formatCoordinate(complaint.location.longitude, 'lng')}
              </span>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="explore-card__admin">
            <div className="explore-card__section">
              <b className="explore-card__section-title">
                <Gauge size={13} aria-hidden="true" /> Severity
              </b>
              <Badge tone={LEVEL_TONE[sev.level]} dot>
                {sev.level} · {sev.score}/100
              </Badge>
            </div>
            {complaint.assignedDepartmentId && (
              <div className="explore-card__section">
                <b className="explore-card__section-title">
                  <Building2 size={13} aria-hidden="true" /> Department
                </b>
                <span className="text-sm">{complaint.assignedDepartmentName || 'Assigned'}</span>
              </div>
            )}
            <div className="explore-card__section">
              <b className="explore-card__section-title">
                <User size={13} aria-hidden="true" /> Complainant
              </b>
              <span className="text-sm text-muted">
                {complaint.createdByName || complaint.createdBy || 'Anonymous'}
              </span>
            </div>
            <Link to={`/admin/complaints/${complaint.id}`} style={{ display: 'block', marginTop: 'var(--sp-3)' }}>
              <Button variant="primary" size="sm" iconRight={ArrowUpRight} block>
                Open in admin
              </Button>
            </Link>
          </div>
        )}

        {!isAdmin && (
          <p className="explore-card__privacy">
            Public view — complainant identity and internal notes are hidden. Sign in as an
            administrator for the full record.
          </p>
        )}
      </div>
    </div>
  )
}
