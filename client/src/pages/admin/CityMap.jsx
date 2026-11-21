import { useMemo, useState } from 'react'
import {
  Map as MapIcon,
  MapPin,
  Flame,
  Building2,
  Layers,
  Activity,
  CheckCircle2,
  Radio,
} from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { filterAndSortComplaints, uniqueAreas } from '../../lib/complaints.js'
import { areaInsights } from '../../lib/analytics.js'
import { CATEGORIES, STATUSES, getCategory } from '../../lib/constants.js'
import { STATUS_COLORS } from '../../lib/leaflet.js'
import { formatPercent, formatNumber } from '../../lib/formatters.js'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard, Segmented } from '../../components/ui/Display.jsx'
import { SearchBar, Select } from '../../components/ui/Form.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { EmptyState, ErrorState, MockBanner } from '../../components/ui/Feedback.jsx'
import { ComplaintMap } from '../../components/map/ComplaintMap.jsx'

const VIEW_OPTIONS = [
  { value: 'markers', label: 'Markers', icon: MapPin },
  { value: 'heat', label: 'Heatmap', icon: Flame },
]

const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.short }))
const statusOptions = STATUSES.map((s) => ({ value: s.value, label: s.label }))

export default function CityMap() {
  const { complaints, loading, error, reload } = useComplaints()
  const [view, setView] = useState('markers')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [area, setArea] = useState('')

  const debouncedSearch = useDebounce(search, 250)

  const areas = useMemo(() => uniqueAreas(complaints), [complaints])

  const filtered = useMemo(
    () =>
      filterAndSortComplaints(complaints, {
        search: debouncedSearch,
        status,
        category,
        area,
        sort: 'newest',
      }).filter((c) => c.location?.latitude != null && c.location?.longitude != null),
    [complaints, debouncedSearch, status, category, area],
  )

  const insights = useMemo(() => areaInsights(filtered), [filtered])
  const active = filtered.filter((c) => ['submitted', 'acknowledged', 'in_progress'].includes(c.status)).length
  const resolved = filtered.filter((c) => c.status === 'resolved').length

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Intelligence"
        title="City map"
        subtitle="Geospatial view of civic complaints, hotspots and area-wise workload."
        actions={<Segmented options={VIEW_OPTIONS} value={view} onChange={setView} />}
      />

      <MockBanner>
        Markers plot the live complaint coordinates returned by the API. The heat layer and area
        insights are computed in the browser from those same records — no dedicated geospatial
        service is connected.
      </MockBanner>

      {error ? (
        <Card pad>
          <ErrorState title="Could not load map data" text={error} onRetry={reload} />
        </Card>
      ) : (
        <>
          <div className="grid grid-4">
            <StatCard
              label="Mapped complaints"
              value={filtered.length}
              icon={MapPin}
              tone="blue"
              hint={`of ${complaints.length} total`}
            />
            <StatCard label="Areas covered" value={areas.length} icon={Building2} tone="teal" />
            <StatCard label="Active" value={active} icon={Activity} tone="amber" />
            <StatCard label="Resolved" value={resolved} icon={CheckCircle2} tone="teal" />
          </div>

          <div className="map-shell">
            <div className="map-shell__toolbar">
              <div className="map-panel row gap-2 wrap grow">
                <div style={{ minWidth: 220, flex: 1 }}>
                  <SearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search mapped complaints…"
                    onClear={() => setSearch('')}
                  />
                </div>
                <Select
                  aria-label="Filter by status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  options={statusOptions}
                  placeholder="All statuses"
                />
                <Select
                  aria-label="Filter by category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={categoryOptions}
                  placeholder="All categories"
                />
                <Select
                  aria-label="Filter by area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  options={areas.map((a) => ({ value: a, label: a }))}
                  placeholder="All areas"
                />
                <span className="row gap-2 text-xs fw-700" style={{ color: '#93c5fd' }}>
                  <Radio size={14} aria-hidden="true" />
                  {filtered.length} pinned
                </span>
              </div>
            </div>

            {loading ? (
              <Skeleton height={540} radius="var(--radius-xl)" />
            ) : filtered.length === 0 ? (
              <div style={{ background: '#0a1a2f', padding: 'var(--sp-16)' }}>
                <EmptyState
                  icon={MapIcon}
                  title="No mapped complaints"
                  text={
                    complaints.length === 0
                      ? 'Complaints with a selected location will appear on the map.'
                      : 'No complaints with coordinates match the current filters.'
                  }
                />
              </div>
            ) : (
              <ComplaintMap
                complaints={filtered}
                dark
                height={540}
                fit
                showHeat={view === 'heat'}
                showClusters={view === 'markers'}
              />
            )}

            <div
              className="map-panel map-legend"
              style={{ position: 'absolute', left: 'var(--sp-4)', bottom: 'var(--sp-4)', zIndex: 500 }}
            >
              <div className="row gap-2 fw-700" style={{ color: '#e2e8f0', fontSize: 'var(--fs-xs)' }}>
                <Layers size={14} aria-hidden="true" /> Status legend
              </div>
              {STATUSES.map((s) => (
                <div className="map-legend__item" key={s.value}>
                  <span
                    className="map-legend__swatch"
                    style={{ background: STATUS_COLORS[s.value] || '#2563eb' }}
                  />
                  {s.label}
                </div>
              ))}
            </div>

            <span className="map-tiles-note">Tiles © OpenStreetMap · CARTO</span>
          </div>

          <div className="split--side">
            <Card>
              <CardHead
                title="Area-wise insights"
                subtitle="Complaint concentration and resolution by neighbourhood"
                icon={Building2}
              />
              <CardBody tight>
                {insights.length === 0 ? (
                  <div style={{ padding: 'var(--sp-6)' }}>
                    <EmptyState
                      icon={MapPin}
                      title="No area data"
                      text="Area insights appear once complaints are filed with a location."
                    />
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Area</th>
                          <th>Top category</th>
                          <th className="tabular">Total</th>
                          <th className="tabular">Active</th>
                          <th className="tabular">Resolved</th>
                          <th>Resolution</th>
                        </tr>
                      </thead>
                      <tbody>
                        {insights.slice(0, 10).map((row) => (
                          <tr key={row.area}>
                            <td className="table__primary">{row.area}</td>
                            <td className="text-sm">{row.topCategory ? getCategory(row.topCategory).short : '—'}</td>
                            <td className="tabular fw-700">{formatNumber(row.total)}</td>
                            <td className="tabular">{formatNumber(row.active)}</td>
                            <td className="tabular">{formatNumber(row.resolved)}</td>
                            <td className="tabular text-sm">{formatPercent(row.resolutionRate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHead title="Hotspots" subtitle="Areas with the highest report count" icon={Flame} />
              <CardBody className="stack gap-3">
                {insights.length === 0 ? (
                  <p className="text-sm text-muted">No hotspots detected yet.</p>
                ) : (
                  insights.slice(0, 6).map((row, i) => (
                    <div className="row between gap-3" key={row.area}>
                      <span className="row gap-3" style={{ minWidth: 0 }}>
                        <span className="badge badge--slate">{i + 1}</span>
                        <span className="text-sm fw-600 text-strong ellipsis">{row.area}</span>
                      </span>
                      <span className="text-xs text-muted tabular">{row.total} reports</span>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
