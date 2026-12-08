import { Building2, Repeat, MapPin, X } from 'lucide-react'
import { Tabs } from '../../../components/ui/Display.jsx'
import { Badge, CategoryBadge } from '../../../components/ui/Badge.jsx'
import { getCategory } from '../../../lib/constants.js'
import { formatPercent, formatNumber } from '../../../lib/formatters.js'

const INTENSITY_TONE = { high: 'red', medium: 'amber', low: 'slate' }

export function ExploreSidePanel({
  active,
  setActive,
  areaInsights,
  recurring,
  departments,
  departmentPerf,
  isAdmin,
  onClose,
  onSelectArea,
}) {
  const tabs = [
    { value: 'areas', label: 'Areas' },
    ...(isAdmin ? [{ value: 'recurring', label: 'Recurring' }, { value: 'departments', label: 'Departments' }] : []),
  ]

  return (
    <aside className="explore-side">
      <div className="explore-side__head">
        <Tabs tabs={tabs} value={active} onChange={setActive} />
        <button type="button" className="explore-side__close" onClick={onClose} aria-label="Close panel">
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="explore-side__body">
        {active === 'areas' && (
          areaInsights.length === 0 ? (
            <p className="text-sm text-muted">No area data available.</p>
          ) : (
            <div className="explore-list">
              {areaInsights.slice(0, 20).map((row) => (
                <button
                  type="button"
                  className="explore-list__item"
                  key={row.area}
                  onClick={() => onSelectArea?.(row.area)}
                >
                  <span className="explore-list__main">
                    <span className="row gap-2" style={{ minWidth: 0 }}>
                      <MapPin size={14} aria-hidden="true" />
                      <span className="fw-600 text-strong ellipsis">{row.area}</span>
                    </span>
                    <span className="text-xs text-muted">
                      {row.topCategory ? getCategory(row.topCategory).short : '—'}
                    </span>
                  </span>
                  <span className="explore-list__meta">
                    <strong>{formatNumber(row.total)}</strong>
                    <span className="text-muted">{formatPercent(row.resolutionRate)} resolved</span>
                  </span>
                </button>
              ))}
            </div>
          )
        )}

        {active === 'recurring' && isAdmin && (
          recurring.length === 0 ? (
            <p className="text-sm text-muted">No recurring issue patterns detected.</p>
          ) : (
            <div className="explore-list">
              {recurring.slice(0, 20).map((g) => (
                <div className="explore-list__item" key={g.key}>
                  <span className="explore-list__main">
                    <span className="row gap-2" style={{ minWidth: 0 }}>
                      <Repeat size={14} aria-hidden="true" />
                      <span className="fw-600 text-strong ellipsis">{g.area}</span>
                    </span>
                    <CategoryBadge category={g.category} />
                  </span>
                  <span className="explore-list__meta">
                    <Badge tone={INTENSITY_TONE[g.intensity]} dot>
                      {g.intensity}
                    </Badge>
                    <span className="text-muted">{formatNumber(g.count)} reports</span>
                  </span>
                </div>
              ))}
            </div>
          )
        )}

        {active === 'departments' && isAdmin && (
          departments.length === 0 ? (
            <p className="text-sm text-muted">No departments available.</p>
          ) : (
            <div className="explore-list">
              {departmentPerf.map((d) => {
                const dept = departments.find((x) => x.id === d.id)
                return (
                  <div className="explore-list__item" key={d.id}>
                    <span className="explore-list__main">
                      <span className="row gap-2" style={{ minWidth: 0 }}>
                        <Building2 size={14} aria-hidden="true" />
                        <span className="fw-600 text-strong ellipsis">{d.name}</span>
                      </span>
                      <span className="text-xs text-muted">
                        {dept?.supportedCategories?.length
                          ? `${dept.supportedCategories.length} categories`
                          : 'General'}
                      </span>
                    </span>
                    <span className="explore-list__meta">
                      <strong>{formatNumber(d.assigned)}</strong>
                      <span className="text-muted">
                        {formatNumber(d.resolved)} resolved
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>
    </aside>
  )
}
