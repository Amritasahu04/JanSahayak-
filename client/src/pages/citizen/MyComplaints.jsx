import { useMemo, useState } from 'react'
import { PlusCircle, ClipboardList } from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import { usePagination } from '../../hooks/usePagination.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { filterAndSortComplaints, uniqueAreas } from '../../lib/complaints.js'
import { PAGE_SIZE, STATUSES } from '../../lib/constants.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, Pagination, Tabs } from '../../components/ui/Display.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx'
import { ComplaintCard } from '../../components/complaints/ComplaintCard.jsx'
import { ComplaintFilters } from '../../components/complaints/ComplaintFilters.jsx'
import { countBy } from '../../lib/analytics.js'

const CATEGORY_TABS = [{ value: 'all', label: 'All' }].concat(
  STATUSES.map((s) => ({ value: s.value, label: s.label })),
)

export default function MyComplaints() {
  const { complaints, loading, error, reload } = useComplaints()
  const [status, setStatus] = useState('all')
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    area: '',
    sort: 'newest',
  })
  const debouncedSearch = useDebounce(filters.search, 250)

  const counts = useMemo(() => countBy(complaints, (c) => c.status), [complaints])
  const areas = useMemo(() => uniqueAreas(complaints), [complaints])

  const tabs = useMemo(
    () =>
      CATEGORY_TABS.map((t) => ({
        ...t,
        count: t.value === 'all' ? complaints.length : counts[t.value] || 0,
      })),
    [complaints.length, counts],
  )

  const filtered = useMemo(() => {
    const list = status === 'all' ? complaints : complaints.filter((c) => c.status === status)
    return filterAndSortComplaints(list, { ...filters, search: debouncedSearch })
  }, [complaints, status, filters, debouncedSearch])

  const pagination = usePagination(filtered, PAGE_SIZE)

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Citizen Portal"
        title="My Complaints"
        subtitle="Every issue you've reported, with live status and tracking."
        actions={
          <Button to="/citizen/complaints/new" variant="primary" icon={PlusCircle}>
            Report an issue
          </Button>
        }
      />

      {error ? (
        <Card pad>
          <ErrorState title="Could not load complaints" text={error} onRetry={reload} />
        </Card>
      ) : (
        <>
          <Tabs tabs={tabs} value={status} onChange={(v) => { setStatus(v); pagination.reset() }} />

          <ComplaintFilters
            filters={{ ...filters, status: '' }}
            onChange={setFilters}
            areas={areas}
            showStatus={false}
            resultCount={filtered.length}
          />

          {loading ? (
            <Card pad>
              <SkeletonRows rows={6} />
            </Card>
          ) : filtered.length === 0 ? (
            <Card pad>
              <EmptyState
                icon={ClipboardList}
                title={complaints.length === 0 ? 'No complaints yet' : 'No matching complaints'}
                text={
                  complaints.length === 0
                    ? 'Your reported issues will appear here once you submit one.'
                    : 'Try changing the status filter or clearing your search.'
                }
                action={
                  complaints.length === 0 ? (
                    <Button to="/citizen/complaints/new" variant="primary" size="sm" icon={PlusCircle}>
                      Report your first issue
                    </Button>
                  ) : null
                }
              />
            </Card>
          ) : (
            <>
              <div className="stack gap-4">
                {pagination.pageItems.map((c) => (
                  <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />
                ))}
              </div>
              <Card>
                <CardBody tight>
                  <Pagination
                    page={pagination.page}
                    pageCount={pagination.pageCount}
                    onChange={pagination.setPage}
                    start={pagination.start}
                    end={pagination.end}
                    total={pagination.total}
                    itemLabel="complaints"
                  />
                </CardBody>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}
