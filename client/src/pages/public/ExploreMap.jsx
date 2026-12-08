import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import {
  getPublicComplaints,
  getPublicDepartments,
  getPublicAreas,
  PUBLIC_MAP_NOTE,
} from '../../api/publicMapApi.js'
import { filterAndSortComplaints } from '../../lib/complaints.js'
import { summarize, areaInsights, departmentPerformance } from '../../lib/analytics.js'
import { detectRecurring, severityScore } from '../../lib/intelligence.js'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../lib/constants.js'
import { ComplaintMap } from '../../components/map/ComplaintMap.jsx'
import { MockBanner, ErrorState, LoadingBlock } from '../../components/ui/Feedback.jsx'
import { ExploreTopBar } from './explore/ExploreTopBar.jsx'
import { ExploreFilters } from './explore/ExploreFilters.jsx'
import { ExploreStats, ExploreLegend } from './explore/ExploreStats.jsx'
import { ExploreSidePanel } from './explore/ExploreSidePanel.jsx'
import { ExploreComplaintCard } from './explore/ExploreComplaintCard.jsx'

const EMPTY_FILTERS = {
  search: '',
  category: '',
  status: '',
  area: '',
  departmentId: '',
  severity: '',
  dateFrom: '',
  dateTo: '',
}

export default function ExploreMap() {
  const { isAdmin } = useAuth()
  const toast = useToast()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [complaints, setComplaints] = useState([])
  const [departments, setDepartments] = useState([])
  const [areaList, setAreaList] = useState([])

  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [showHeat, setShowHeat] = useState(true)
  const [tile, setTile] = useState('dark')
  const [colorBy, setColorBy] = useState('category')
  const [selected, setSelected] = useState(null)
  const [sideOpen, setSideOpen] = useState(true)
  const [sideTab, setSideTab] = useState('areas')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [items, depts, areas] = await Promise.all([
        getPublicComplaints(),
        getPublicDepartments(),
        getPublicAreas(),
      ])
      setComplaints(items)
      setDepartments(depts)
      setAreaList(areas.map((a) => a.area))
    } catch (err) {
      const message = err?.message || 'Unable to load map data'
      setError(message)
      toast.error('Map data failed', message)
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  const mapped = useMemo(
    () =>
      complaints.filter(
        (c) => c.location?.latitude != null && c.location?.longitude != null,
      ),
    [complaints],
  )

  const filtered = useMemo(() => {
    let list = filterAndSortComplaints(mapped, filters)
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom).getTime()
      list = list.filter((c) => new Date(c.createdAt).getTime() >= from)
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo).getTime() + 86400000
      list = list.filter((c) => new Date(c.createdAt).getTime() <= to)
    }
    if (filters.severity) {
      list = list.filter((c) => severityScore(c).level === filters.severity)
    }
    return list
  }, [mapped, filters])

  const summary = useMemo(() => summarize(filtered), [filtered])
  const insights = useMemo(() => areaInsights(filtered), [filtered])
  const recurring = useMemo(() => detectRecurring(filtered), [filtered])
  const deptPerf = useMemo(
    () => departmentPerformance(filtered, departments),
    [filtered, departments],
  )

  const resetFilters = () => setFilters(EMPTY_FILTERS)

  const selectArea = (area) => {
    setFilters((f) => ({ ...f, area }))
    setSelected(null)
  }

  return (
    <div className="explore-map">
      <ExploreTopBar isAdmin={isAdmin} count={filtered.length} />

      <div className="explore-map__body">
        {error ? (
          <div className="explore-map__state">
            <ErrorState
              title="Could not load the civic map"
              text={error}
              onRetry={load}
            />
          </div>
        ) : loading ? (
          <div className="explore-map__state">
            <LoadingBlock label="Loading civic map…" />
          </div>
        ) : (
          <>
            <ComplaintMap
              complaints={filtered}
              tile={tile}
              center={DEFAULT_MAP_CENTER}
              zoom={DEFAULT_MAP_ZOOM}
              showHeat={showHeat}
              showClusters
              showPopup={false}
              colorBy={colorBy}
              fit={filtered.length > 0}
              height="100%"
              onSelect={(c) => setSelected(c)}
              className="explore-map__canvas"
            />

            <div className="explore-map__overlay">
              <div className="explore-map__top">
                <ExploreFilters
                  filters={filters}
                  setFilters={setFilters}
                  areas={areaList}
                  departments={departments}
                  isAdmin={isAdmin}
                  showHeat={showHeat}
                  setShowHeat={setShowHeat}
                  tile={tile}
                  setTile={setTile}
                  colorBy={colorBy}
                  setColorBy={setColorBy}
                  onReset={resetFilters}
                />
                <ExploreStats summary={summary} />
              </div>

              <div className="explore-map__bottom">
                <ExploreLegend colorBy={colorBy} />
                {sideOpen && (
                  <ExploreSidePanel
                    active={sideTab}
                    setActive={setSideTab}
                    areaInsights={insights}
                    recurring={recurring}
                    departments={departments}
                    departmentPerf={deptPerf}
                    isAdmin={isAdmin}
                    onClose={() => setSideOpen(false)}
                    onSelectArea={selectArea}
                  />
                )}
              </div>

              {selected && (
                <ExploreComplaintCard
                  complaint={selected}
                  isAdmin={isAdmin}
                  onClose={() => setSelected(null)}
                />
              )}

              <div className="explore-map__note">
                <MockBanner>{PUBLIC_MAP_NOTE}</MockBanner>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
