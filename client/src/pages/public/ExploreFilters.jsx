import { SlidersHorizontal, X, Flame, Layers3 } from 'lucide-react'
import { SearchBar, Select } from '../../../components/ui/Form.jsx'
import { Segmented } from '../../../components/ui/Display.jsx'
import { CATEGORIES, STATUSES } from '../../../lib/constants.js'

const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.short }))
const statusOptions = STATUSES.map((s) => ({ value: s.value, label: s.label }))

const severityOptions = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const TILE_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'satellite', label: 'Satellite' },
]

const COLOR_OPTIONS = [
  { value: 'status', label: 'By status' },
  { value: 'category', label: 'By category' },
]

export function ExploreFilters({
  filters,
  setFilters,
  areas,
  departments,
  isAdmin,
  showHeat,
  setShowHeat,
  tile,
  setTile,
  colorBy,
  setColorBy,
  onReset,
}) {
  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }))

  return (
    <div className="explore-filters">
      <div className="explore-filters__head">
        <span className="row gap-2" style={{ color: '#f1f5f9', fontWeight: 700 }}>
          <SlidersHorizontal size={15} aria-hidden="true" /> Filters
        </span>
        <button
          type="button"
          className="explore-filters__reset"
          onClick={onReset}
          aria-label="Reset filters"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="explore-filters__body">
        <SearchBar
          value={filters.search}
          onChange={(v) => set('search', v)}
          placeholder="Search complaints…"
          onClear={() => set('search', '')}
        />

        <Select
          label="Category"
          value={filters.category}
          onChange={(e) => set('category', e.target.value)}
          options={categoryOptions}
          placeholder="All categories"
        />

        <Select
          label="Status"
          value={filters.status}
          onChange={(e) => set('status', e.target.value)}
          options={statusOptions}
          placeholder="All statuses"
        />

        <Select
          label="Area"
          value={filters.area}
          onChange={(e) => set('area', e.target.value)}
          options={areas.map((a) => ({ value: a, label: a }))}
          placeholder="All areas"
        />

        {isAdmin && (
          <>
            <Select
              label="Department"
              value={filters.departmentId}
              onChange={(e) => set('departmentId', e.target.value)}
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              placeholder="All departments"
            />
            <Select
              label="Severity"
              value={filters.severity}
              onChange={(e) => set('severity', e.target.value)}
              options={severityOptions}
              placeholder="All severities"
            />
          </>
        )}

        <div className="explore-filters__dates">
          <div className="explore-filters__date-field">
            <label className="field__label" htmlFor="explore-date-from">From</label>
            <input
              id="explore-date-from"
              type="date"
              className="input"
              value={filters.dateFrom}
              onChange={(e) => set('dateFrom', e.target.value)}
              aria-label="Reported from date"
            />
          </div>
          <div className="explore-filters__date-field">
            <label className="field__label" htmlFor="explore-date-to">To</label>
            <input
              id="explore-date-to"
              type="date"
              className="input"
              value={filters.dateTo}
              onChange={(e) => set('dateTo', e.target.value)}
              aria-label="Reported to date"
            />
          </div>
        </div>

        <div className="explore-filters__toggles">
          <button
            type="button"
            className={`explore-toggle ${showHeat ? 'is-active' : ''}`}
            onClick={() => setShowHeat((v) => !v)}
            aria-pressed={showHeat}
          >
            <Flame size={14} aria-hidden="true" />
            Heatmap
          </button>
        </div>

        <div className="explore-filters__segmented">
          <span className="field__label">Map style</span>
          <Segmented options={TILE_OPTIONS} value={tile} onChange={setTile} />
        </div>

        <div className="explore-filters__segmented">
          <span className="field__label">
            <Layers3 size={12} aria-hidden="true" /> Markers
          </span>
          <Segmented options={COLOR_OPTIONS} value={colorBy} onChange={setColorBy} />
        </div>
      </div>
    </div>
  )
}
