import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { getCategory } from '../../lib/constants.js'
import { StatusChip, PriorityBadge } from '../ui/Badge.jsx'
import { formatDate } from '../../lib/formatters.js'
import { EmptyState } from '../ui/Feedback.jsx'

/**
 * Dense tabular view of complaints for admin/citizen list screens.
 * `departments` is an optional map of { id -> name } for the Assigned column.
 */
export function ComplaintTable({
  complaints = [],
  departmentNames = {},
  linkPrefix = '/admin/complaints',
  columns = ['category', 'status', 'priority', 'area', 'department', 'created'],
  onRowAction,
  emptyTitle = 'No complaints found',
  emptyText = 'Try adjusting your filters or search terms.',
}) {
  if (!complaints.length) {
    return <EmptyState title={emptyTitle} text={emptyText} />
  }

  const has = (c) => columns.includes(c)

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Complaint</th>
            {has('category') && <th>Category</th>}
            {has('status') && <th>Status</th>}
            {has('priority') && <th>Priority</th>}
            {has('area') && <th>Area</th>}
            {has('department') && <th>Department</th>}
            {has('created') && <th>Created</th>}
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => {
            const category = getCategory(c.category)
            const CatIcon = category.icon
            const deptName = departmentNames[c.assignedDepartmentId]
            return (
              <tr key={c.id}>
                <td>
                  <div className="row gap-3">
                    <span className={`icon-tile icon-tile--sm icon-tile--${category.tone === 'slate' ? 'blue' : category.tone}`}>
                      <CatIcon size={15} aria-hidden="true" />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <Link to={`${linkPrefix}/${c.id}`} className="table__primary clamp-2" style={{ display: 'block' }}>
                        {c.title}
                      </Link>
                      <span className="text-xs text-muted mono">
                        #{String(c.id).slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </td>
                {has('category') && <td>{category.short}</td>}
                {has('status') && (
                  <td>
                    <StatusChip status={c.status} />
                  </td>
                )}
                {has('priority') && (
                  <td>
                    <PriorityBadge priority={c.priority} />
                  </td>
                )}
                {has('area') && (
                  <td>
                    <span className="row gap-1 text-sm">
                      <MapPin size={13} className="text-muted" aria-hidden="true" />
                      {c.location?.area}
                    </span>
                  </td>
                )}
                {has('department') && (
                  <td className="text-sm">{deptName || <span className="text-muted">Unassigned</span>}</td>
                )}
                {has('created') && <td className="text-sm tabular">{formatDate(c.createdAt)}</td>}
                <td>
                  <div className="table__actions">
                    {onRowAction ? (
                      onRowAction(c)
                    ) : (
                      <Link to={`${linkPrefix}/${c.id}`} className="btn btn--ghost btn--sm">
                        View <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ComplaintTable
