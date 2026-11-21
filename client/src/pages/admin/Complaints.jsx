import { useMemo, useState } from 'react'
import { Download, ClipboardList } from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDepartments } from '../../hooks/useDepartments.js'
import { usePagination } from '../../hooks/usePagination.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useToast } from '../../hooks/useToast.js'
import { filterAndSortComplaints, uniqueAreas } from '../../lib/complaints.js'
import { PAGE_SIZE } from '../../lib/constants.js'
import { downloadCsv, todayStamp } from '../../lib/export.js'
import { categoryLabel, statusLabel, formatDate } from '../../lib/formatters.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, Pagination } from '../../components/ui/Display.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { ErrorState } from '../../components/ui/Feedback.jsx'
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx'
import { ComplaintFilters } from '../../components/complaints/ComplaintFilters.jsx'

const INITIAL = { search: '', status: '', category: '', area: '', departmentId: '', sort: 'newest' }

export default function AdminComplaints() {
  const { complaints, loading, error, reload } = useComplaints()
  const { departments } = useDepartments()
  const toast = useToast()

  const [filters, setFilters] = useState(INITIAL)
  const debouncedSearch = useDebounce(filters.search, 250)

  const areas = useMemo(() => uniqueAreas(complaints), [complaints])
  const departmentNames = useMemo(
    () => Object.fromEntries(departments.map((d) => [d.id, d.name])),
    [departments],
  )

  const filtered = useMemo(
    () => filterAndSortComplaints(complaints, { ...filters, search: debouncedSearch }),
    [complaints, filters, debouncedSearch],
  )

  const pagination = usePagination(filtered, PAGE_SIZE)

  const updateFilters = (next) => {
    setFilters(next)
    pagination.reset()
  }

  const exportCsv = () => {
    if (!filtered.length) {
      toast.warn('Nothing to export', 'No complaints match the current filters.')
      return
    }
    downloadCsv(
      `jansahayak-complaints-${todayStamp()}.csv`,
      filtered,
      [
        { header: 'Reference', value: (c) => String(c.id).slice(-8).toUpperCase() },
        { header: 'Title', value: (c) => c.title },
        { header: 'Category', value: (c) => categoryLabel(c.category) },
        { header: 'Status', value: (c) => statusLabel(c.status) },
        { header: 'Priority', value: (c) => c.priority },
        { header: 'Area', value: (c) => c.location?.area || '' },
        { header: 'City', value: (c) => c.location?.city || '' },
        { header: 'Department', value: (c) => departmentNames[c.assignedDepartmentId] || 'Unassigned' },
        { header: 'Created', value: (c) => formatDate(c.createdAt) },
      ],
    )
    toast.success('Export ready', 'Complaints exported as CSV.')
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Complaint management"
        subtitle="Verify, assign and progress complaints across all departments."
        actions={
          <Button variant="secondary" icon={Download} onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />

      {error ? (
        <Card pad>
          <ErrorState title="Could not load complaints" text={error} onRetry={reload} />
        </Card>
      ) : (
        <>
          <ComplaintFilters
            filters={filters}
            onChange={updateFilters}
            areas={areas}
            departments={departments}
            showDepartment
            resultCount={filtered.length}
          />

          <Card>
            <CardBody tight>
              {loading ? (
                <div style={{ padding: 'var(--sp-5)' }}>
                  <SkeletonRows rows={8} />
                </div>
              ) : (
                <ComplaintTable
                  complaints={pagination.pageItems}
                  departmentNames={departmentNames}
                  columns={['category', 'status', 'priority', 'area', 'department', 'created']}
                  linkPrefix="/admin/complaints"
                />
              )}
            </CardBody>
          </Card>

          {!loading && filtered.length > 0 && (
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
          )}

          {!loading && filtered.length === 0 && (
            <Card pad>
              <div className="empty">
                <span className="empty__icon">
                  <ClipboardList size={30} aria-hidden="true" />
                </span>
                <h4 className="empty__title">
                  {complaints.length === 0 ? 'No complaints yet' : 'No matching complaints'}
                </h4>
                <p className="empty__text">
                  {complaints.length === 0
                    ? 'Complaints filed by citizens will appear here.'
                    : 'Adjust the filters or clear the search to see more results.'}
                </p>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
