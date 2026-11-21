import { Link } from 'react-router-dom'
import {
  PlusCircle,
  ClipboardList,
  Clock,
  CheckCircle2,
  Activity,
  ArrowRight,
  RefreshCw,
  MapPin,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useComplaints } from '../../hooks/useComplaints.js'
import { summarize } from '../../lib/analytics.js'
import { formatPercent } from '../../lib/formatters.js'
import { ACTIVE_STATUSES } from '../../lib/constants.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard } from '../../components/ui/Display.jsx'
import { SkeletonCards, SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { ErrorState, EmptyState } from '../../components/ui/Feedback.jsx'
import { ComplaintCard } from '../../components/complaints/ComplaintCard.jsx'

export default function CitizenDashboard() {
  const { user } = useAuth()
  const { complaints, loading, error, reload } = useComplaints()

  const stats = summarize(complaints)
  const recent = complaints.slice(0, 5)
  const firstName = (user?.name || 'there').split(' ')[0]

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Citizen Dashboard"
        title={`Welcome back, ${firstName}`}
        subtitle="Track your civic reports and see what the city is acting on."
        actions={
          <Button to="/citizen/complaints/new" variant="primary" icon={PlusCircle}>
            Report an issue
          </Button>
        }
      />

      {error ? (
        <Card pad>
          <ErrorState
            title="Could not load your complaints"
            text={error}
            onRetry={reload}
          />
        </Card>
      ) : loading ? (
        <SkeletonCards count={4} />
      ) : (
        <div className="grid grid-4">
          <StatCard label="Total reports" value={stats.total} icon={ClipboardList} tone="blue" />
          <StatCard label="Active" value={stats.active} icon={Activity} tone="amber" hint="Awaiting resolution" />
          <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="teal" />
          <StatCard
            label="Resolution rate"
            value={formatPercent(stats.resolutionRate)}
            icon={Clock}
            tone="blue"
            hint={`${stats.inProgress} in progress`}
          />
        </div>
      )}

      <div className="split--side">
        <Card>
          <CardHead
            title="Recent activity"
            subtitle="Your latest complaints and their status"
            icon={ClipboardList}
            actions={
              <Button to="/citizen/complaints" variant="ghost" size="sm" iconRight={ArrowRight}>
                View all
              </Button>
            }
          />
          <CardBody>
            {loading ? (
              <SkeletonRows rows={4} />
            ) : recent.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No complaints yet"
                text="Report a civic issue and it will appear here with live status updates."
                action={
                  <Button to="/citizen/complaints/new" variant="primary" size="sm" icon={PlusCircle}>
                    Report your first issue
                  </Button>
                }
              />
            ) : (
              <div className="stack gap-4">
                {recent.map((c) => (
                  <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <div className="stack gap-6">
          <Card pad className="card--raised">
            <span className="eyebrow">Quick actions</span>
            <div className="stack gap-3 mt-4">
              <Button to="/citizen/complaints/new" variant="primary" block icon={PlusCircle}>
                Report an issue
              </Button>
              <Button to="/citizen/complaints" variant="secondary" block icon={ClipboardList}>
                My complaints
              </Button>
              <Button to="/notifications" variant="ghost" block icon={RefreshCw}>
                Notifications
              </Button>
            </div>
          </Card>

          <Card pad>
            <span className="eyebrow">By status</span>
            <div className="stack gap-3 mt-4">
              {[
                { label: 'Submitted', value: stats.submitted, status: 'submitted' },
                { label: 'Acknowledged', value: stats.acknowledged, status: 'acknowledged' },
                { label: 'In progress', value: stats.inProgress, status: 'in_progress' },
                { label: 'Resolved', value: stats.resolved, status: 'resolved' },
              ].map((row) => (
                <div className="row between gap-3" key={row.status}>
                  <span className={`status-chip status-chip--${row.status}`}>{row.label}</span>
                  <span className="fw-700 tabular">{row.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card pad>
            <span className="eyebrow row gap-2">
              <MapPin size={14} aria-hidden="true" /> Tip
            </span>
            <p className="text-sm text-muted mt-2">
              Adding a precise location and a clear photo helps the civic team resolve your issue
              faster.
            </p>
            {ACTIVE_STATUSES.length > 0 && (
              <Link to="/how-it-works" className="btn btn--ghost btn--sm mt-4">
                How resolution works <ArrowRight size={14} />
              </Link>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
