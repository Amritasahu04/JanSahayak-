import { useMemo, useState } from 'react'
import {
  Download,
  ClipboardList,
  CheckCircle2,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Building2,
  CalendarDays,
} from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDepartments } from '../../hooks/useDepartments.js'
import { useToast } from '../../hooks/useToast.js'
import {
  summarize,
  trendSeries,
  categoryDistribution,
  statusDistribution,
  departmentPerformance,
  dailyVolume,
} from '../../lib/analytics.js'
import { downloadCsv, todayStamp } from '../../lib/export.js'
import { formatPercent, formatDuration, formatNumber } from '../../lib/formatters.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard, Segmented, ProgressBar } from '../../components/ui/Display.jsx'
import { SkeletonCards, SkeletonChart } from '../../components/ui/Skeleton.jsx'
import { ErrorState, MockBanner } from '../../components/ui/Feedback.jsx'
import {
  TrendChart,
  CategoryDonut,
  StatusBars,
  DeptBars,
  VolumeArea,
} from '../../components/charts/Charts.jsx'

const RANGE_OPTIONS = [
  { value: 3, label: '3M' },
  { value: 6, label: '6M' },
  { value: 12, label: '12M' },
]

export default function Analytics() {
  const { complaints, loading, error, reload } = useComplaints()
  const { departments } = useDepartments()
  const toast = useToast()
  const [months, setMonths] = useState(6)

  const stats = useMemo(() => summarize(complaints), [complaints])
  const trend = useMemo(() => trendSeries(complaints, months), [complaints, months])
  const categories = useMemo(() => categoryDistribution(complaints), [complaints])
  const statuses = useMemo(() => statusDistribution(complaints), [complaints])
  const volume = useMemo(() => dailyVolume(complaints, 14), [complaints])
  const depts = useMemo(
    () => departmentPerformance(complaints, departments),
    [complaints, departments],
  )

  const exportReport = () => {
    if (!complaints.length) {
      toast.warn('Nothing to export', 'No complaint records are available yet.')
      return
    }
    const rows = [
      { section: 'Summary', metric: 'Total complaints', value: stats.total },
      { section: 'Summary', metric: 'Resolved', value: stats.resolved },
      { section: 'Summary', metric: 'Active', value: stats.active },
      { section: 'Summary', metric: 'Resolution rate', value: `${Math.round(stats.resolutionRate)}%` },
      { section: 'Summary', metric: 'Avg. resolution time (hrs)', value: Math.round(stats.avgResolutionHours) },
      ...statuses.map((s) => ({
        section: 'By status',
        metric: s.label,
        value: s.value,
      })),
      ...categories.map((c) => ({
        section: 'By category',
        metric: c.name,
        value: c.value,
      })),
      ...depts.map((d) => ({
        section: 'By department',
        metric: d.name,
        value: `${d.assigned} assigned / ${d.resolved} resolved (${d.resolutionRate}%)`,
      })),
    ]
    downloadCsv(`jansahayak-analytics-${todayStamp()}.csv`, rows, [
      { header: 'Section', value: (r) => r.section },
      { header: 'Metric', value: (r) => r.metric },
      { header: 'Value', value: (r) => r.value },
    ])
    toast.success('Report exported', 'Analytics summary downloaded as CSV.')
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Analytics & reporting"
        subtitle="Complaint trends, resolution performance and department workload across the city."
        actions={
          <Button variant="secondary" icon={Download} onClick={exportReport}>
            Export report
          </Button>
        }
      />

      <MockBanner>
        Figures are aggregated in the browser from the complaint records returned by the API. The
        backend does not expose a dedicated analytics endpoint, so results are limited to the
        records your account can load.
      </MockBanner>

      {error ? (
        <Card pad>
          <ErrorState title="Could not load analytics data" text={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <>
          <SkeletonCards count={4} />
          <Card>
            <CardBody>
              <SkeletonChart height={300} />
            </CardBody>
          </Card>
        </>
      ) : (
        <>
          <div className="grid grid-4">
            <StatCard label="Total complaints" value={stats.total} icon={ClipboardList} tone="blue" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="teal" />
            <StatCard
              label="Resolution rate"
              value={formatPercent(stats.resolutionRate)}
              icon={BarChart3}
              tone="blue"
              hint={`${stats.active} still active`}
            />
            <StatCard
              label="Avg. resolution time"
              value={formatDuration(stats.avgResolutionHours)}
              icon={Clock}
              tone="amber"
              hint="Across resolved complaints"
            />
          </div>

          <Card>
            <CardHead
              title="Complaint trend"
              subtitle="Reported vs resolved volume over time"
              icon={BarChart3}
              actions={
                <Segmented options={RANGE_OPTIONS} value={months} onChange={setMonths} />
              }
            />
            <CardBody>
              <TrendChart data={trend} height={300} />
            </CardBody>
          </Card>

          <div className="split--side">
            <Card>
              <CardHead
                title="Category distribution"
                subtitle="Share of complaints by civic category"
                icon={PieChart}
              />
              <CardBody>
                {categories.length === 0 ? (
                  <p className="text-sm text-muted">No categorised complaints yet.</p>
                ) : (
                  <CategoryDonut data={categories} height={300} />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHead
                title="Status breakdown"
                subtitle="Where complaints currently sit in the pipeline"
                icon={Activity}
              />
              <CardBody>
                <StatusBars data={statuses} height={300} />
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHead
              title="Daily intake volume"
              subtitle="Complaints recorded per day over the last 14 days"
              icon={CalendarDays}
            />
            <CardBody>
              <VolumeArea data={volume} height={260} />
            </CardBody>
          </Card>

          <div className="split--side">
            <Card>
              <CardHead
                title="Department performance"
                subtitle="Assigned vs resolved workload per department"
                icon={Building2}
              />
              <CardBody>
                {depts.length === 0 ? (
                  <p className="text-sm text-muted">No department assignments recorded yet.</p>
                ) : (
                  <DeptBars data={depts} height={Math.max(300, depts.length * 46)} />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHead
                title="Resolution leaderboard"
                subtitle="Departments ranked by resolution rate"
                icon={CheckCircle2}
              />
              <CardBody className="stack gap-4">
                {depts.length === 0 ? (
                  <p className="text-sm text-muted">No data to rank yet.</p>
                ) : (
                  [...depts]
                    .sort((a, b) => b.resolutionRate - a.resolutionRate)
                    .map((d) => (
                      <div className="stack gap-2" key={d.id}>
                        <div className="row between gap-3">
                          <span className="text-sm fw-600 text-strong ellipsis">{d.name}</span>
                          <span className="text-xs text-muted tabular">
                            {formatNumber(d.resolved)}/{formatNumber(d.assigned)}
                          </span>
                        </div>
                        <ProgressBar
                          value={d.resolutionRate}
                          tone={d.resolutionRate >= 60 ? 'teal' : d.resolutionRate >= 30 ? 'blue' : 'amber'}
                        />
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
