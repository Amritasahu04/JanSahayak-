import { SlidersHorizontal, X } from 'lucide-react'
import { SearchBar, Select } from '../ui/Form.jsx'
import { CATEGORIES, STATUSES, SORT_OPTIONS } from '../../lib/constants.js'

const statusOptions = STATUSES.map((s) => ({ value: s.value, label: s.label }))
const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.short }))
const sortOptions = SORT_OPTIONS.map((s) => ({ value: s.value, label: s.label }))

/**
 * Reusable filter toolbar for complaint lists. Only renders the controls the
 * caller opts into, so citizen and admin screens can share it.
 */
export function ComplaintFilters({
  filters,
  onChange,
  areas = [],
  departments = [],
  showArea = true,
  showDepartment = false,
  showSort = true,
  showStatus = true,
  resultCount,
}) {
  const set = (patch) => onChange({ ...filters, ...patch })
  const areaOptions = areas.map((a) => ({ value: a, label: a }))
  const departmentOptions = [
    { value: 'unassigned', label: 'Unassigned' },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ]

  const activeCount = [
    filters.status,
    filters.category,
    filters.area,
    filters.departmentId,
  ].filter(Boolean).length

  return (
    <div className="card card--flat">
      <div className="card-body--tight" style={{ padding: 'var(--sp-4)' }}>
        <div className="toolbar">
          <div className="toolbar__search">
            <SearchBar
              value={filters.search}
              onChange={(v) => set({ search: v })}
              placeholder="Search by title, area or ID…"
              onClear={() => set({ search: '' })}
            />
          </div>

          {showStatus && (
            <Select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) => set({ status: e.target.value })}
              options={statusOptions}
              placeholder="All statuses"
              className="toolbar__select"
            />
          )}

          <Select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => set({ category: e.target.value })}
            options={categoryOptions}
            placeholder="All categories"
            className="toolbar__select"
          />

          {showArea && areaOptions.length > 0 && (
            <Select
              aria-label="Filter by area"
              value={filters.area}
              onChange={(e) => set({ area: e.target.value })}
              options={areaOptions}
              placeholder="All areas"
              className="toolbar__select"
            />
          )}

          {showDepartment && (
            <Select
              aria-label="Filter by department"
              value={filters.departmentId}
              onChange={(e) => set({ departmentId: e.target.value })}
              options={departmentOptions}
              placeholder="All departments"
              className="toolbar__select"
            />
          )}

          {showSort && (
            <Select
              aria-label="Sort complaints"
              value={filters.sort}
              onChange={(e) => set({ sort: e.target.value })}
              options={sortOptions}
              className="toolbar__select"
            />
          )}

          {activeCount > 0 && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => set({ status: '', category: '', area: '', departmentId: '' })}
            >
              <X size={14} /> Clear
            </button>
          )}

          {resultCount !== undefined && (
            <span className="toolbar__spacer row gap-2 text-xs text-muted fw-600">
              <SlidersHorizontal size={14} />
              {resultCount} result{resultCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ComplaintFilters
