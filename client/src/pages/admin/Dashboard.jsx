import { Link } from 'react-router-dom'
import {
  ClipboardList,
  Activity,
  CheckCircle2,
  Clock,
  ArrowRight,
  Building2,
  Map,
  Sparkles,
  BarChart3,
  AlertTriangle,
} from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDepartments } from '../../hooks/useDepartments.js'
import { summarize, trendSeries, statusDistribution } from '../../lib/analytics.js'
import { buildInsights } from '../../lib/intelligence.js'
import { formatPercent, formatDuration } from '../../lib/formatters.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard } from '../../components/ui/Display.jsx'
import { SkeletonCards, SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { ErrorState } from '../../components/ui/Feedback.jsx'
import { TrendChart } from '../../components/charts/Charts.jsx'
import { ComplaintTable } from '../../components/complaints/ComplaintTable.jsx'

const TONE_ICON = { warn: AlertTriangle, error: AlertTriangle, info: Sparkles, success: CheckCircle2 }

export default function AdminDashboard() {
  const { complaints, loading, error, reload } = useComplaints()
  const { departments } = useDepartments()

  const stats = summarize(complaints)
  const trend = trendSeries(complaints, 6)
  const statusDist = statusDistribution(complaints)
  const insights = buildInsights(complaints).slice(0, 3)
  const departmentNames = Object.fromEntries(departments.map((d) => [d.id, d.name]))
  const recent = complaints.slice(0, 6)

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Operations dashboard"
        subtitle="City-wide complaint intake, resolution and department performance."
        actions={
          <div className="row gap-2 wrap">
            <Button to="/admin/complaints" variant="secondary" icon={ClipboardList}>
              Manage complaints
            </Button>
            <Button to="/admin/map" variant="primary" icon={Map}>
              City map
            </Button>
          </div>
        }
      />

      {error ? (
        <Card pad>
          <ErrorState title="Could not load dashboard data" text={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <SkeletonCards count={4} />
      ) : (
        <>
          <div className="grid grid-4">
            <StatCard label="Total complaints" value={stats.total} icon={ClipboardList} tone="blue" />
            <StatCard label="Active" value={stats.active} icon={Activity} tone="amber" hint="In the pipeline" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="teal" />
            <StatCard
              label="Resolution rate"
              value={formatPercent(stats.resolutionRate)}
              icon={Clock}
              tone="blue"
              hint={`Avg. ${formatDuration(stats.avgResolutionHours)}`}
            />
          </div>

          <div className="split--side">
            <div className="stack gap-6">
              <Card>
                <CardHead
                  title="Complaint trend"
                  subtitle="Reported vs resolved over the last 6 months"
                  icon={BarChart3}
                />
                <CardBody>
                  {loading ? <SkeletonRows rows={4} /> : <TrendChart data={trend} />}
                </CardBody>
              </Card>

              <Card>
                <CardHead
                  title="Recent complaints"
                  subtitle="The latest reports across the city"
                  icon={ClipboardList}
                  actions={
                    <Button to="/admin/complaints" variant="ghost" size="sm" iconRight={ArrowRight}>
                      View all
                    </Button>
                  }
                />
                <CardBody tight>
                  {loading ? (
                    <div style={{ padding: 'var(--sp-5)' }}>
                      <SkeletonRows rows={5} />
                    </div>
                  ) : (
                    <ComplaintTable
                      complaints={recent}
                      departmentNames={departmentNames}
                      columns={['category', 'status', 'priority', 'area', 'created']}
                      linkPrefix="/admin/complaints"
                    />
                  )}
                </CardBody>
              </Card>
            </div>

            <div className="stack gap-6">
              <Card pad className="card--raised">
                <span className="eyebrow row gap-2">
                  <Sparkles size={14} aria-hidden="true" /> Civic insights
                </span>
                {insights.length === 0 ? (
                  <p className="text-sm text-muted mt-3">No standout signals right now.</p>
                ) : (
                  <div className="insight-list mt-4">
                    {insights.map((ins) => {
                      const Icon = TONE_ICON[ins.tone] || Sparkles
                      return (
                        <div className={`insight insight--${ins.tone}`} key={ins.title}>
                          <span className="insight__icon">
                            <Icon size={17} aria-hidden="true" />
                          </span>
                          <div>
                            <b>{ins.title}</b>
                            <p>{ins.body}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
                <Link to="/admin/intelligence" className="btn btn--ghost btn--sm mt-4">
                  Open civic intelligence <ArrowRight size={14} />
                </Link>
              </Card>

              <Card>
                <CardHead title="By status" icon={Activity} />
                <CardBody className="stack gap-3">
                  {statusDist.map((row) => (
                    <div className="row between gap-3" key={row.status}>
                      <span className={`status-chip status-chip--${row.status}`}>{row.label}</span>
                      <span className="fw-700 tabular">{row.value}</span>
                    </div>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHead
                  title="Departments"
                  icon={Building2}
                  actions={
                    <Button to="/admin/departments" variant="ghost" size="sm">
                      Manage
                    </Button>
                  }
                />
                <CardBody className="stack gap-3">
                  {departments.length === 0 ? (
                    <p className="text-sm text-muted">No departments configured yet.</p>
                  ) : (
                    departments.slice(0, 5).map((d) => (
                      <div className="row between gap-3" key={d.id}>
                        <span className="text-sm fw-600 text-strong ellipsis">{d.name}</span>
                        <span className={`badge badge--${d.isActive ? 'teal' : 'slate'}`}>
                          {d.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    ))
                  )}
                </CardBody>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
