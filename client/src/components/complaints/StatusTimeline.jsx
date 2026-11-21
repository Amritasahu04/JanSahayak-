import { getStatus } from '../../lib/constants.js'
import { Building2, PartyPopper, XCircle } from 'lucide-react'
import { formatDateTime } from '../../lib/formatters.js'

/** Renders the server-provided status/assignment audit trail. */
export function StatusTimeline({ history = [], departmentNames = {} }) {
  if (!history.length) {
    return <p className="text-sm text-muted">No history recorded yet.</p>
  }

  const ordered = [...history].sort(
    (a, b) => new Date(a.changedAt) - new Date(b.changedAt),
  )

  return (
    <div className="timeline">
      {ordered.map((entry, i) => {
        const isAssignment = entry.type === 'assignment'
        const meta = getStatus(entry.status)
        const Icon = isAssignment
          ? Building2
          : entry.status === 'resolved'
            ? PartyPopper
            : entry.status === 'rejected'
              ? XCircle
              : meta.icon
        const dotClass = isAssignment ? 'submitted' : entry.status
        const title = isAssignment
          ? `Assigned to ${entry.departmentName || departmentNames[entry.departmentId] || 'department'}`
          : meta.label

        return (
          <div className="timeline__item" key={`${entry.changedAt}-${i}`}>
            <span className={`timeline__dot timeline__dot--${dotClass}`}>
              <Icon size={16} aria-hidden="true" />
            </span>
            <div className="timeline__body">
              <div className="row between gap-3">
                <span className="timeline__title">{title}</span>
                <span className="timeline__time">{formatDateTime(entry.changedAt)}</span>
              </div>
              {entry.note && <p className="timeline__note">{entry.note}</p>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default StatusTimeline
