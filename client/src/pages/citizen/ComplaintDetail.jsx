import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Building2,
  Calendar,
  Hash,
  RefreshCw,
  History,
  Layers,
  Copy,
} from 'lucide-react'
import { getComplaint, getComplaintHistory } from '../../api/complaintApi.js'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDepartments } from '../../hooks/useDepartments.js'
import { getCategory } from '../../lib/constants.js'
import { findDuplicates } from '../../lib/intelligence.js'
import { formatDate, formatDateTime, formatCoordinate, timeAgo } from '../../lib/formatters.js'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, KV } from '../../components/ui/Display.jsx'
import { StatusChip, PriorityBadge } from '../../components/ui/Badge.jsx'
import { ErrorState, LoadingBlock, EmptyState } from '../../components/ui/Feedback.jsx'
import { StatusStepper } from '../../components/complaints/StatusStepper.jsx'
import { StatusTimeline } from '../../components/complaints/StatusTimeline.jsx'
import { ComplaintMap } from '../../components/map/ComplaintMap.jsx'

export default function CitizenComplaintDetail() {
  const { id } = useParams()
  const { complaints } = useComplaints()
  const { departments } = useDepartments()

  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const departmentNames = useMemo(
    () => Object.fromEntries(departments.map((d) => [d.id, d.name])),
    [departments],
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([
      getComplaint(id),
      getComplaintHistory(id).catch(() => []),
    ])
      .then(([c, h]) => {
        if (!active) return
        setComplaint(c)
        setHistory(h || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err?.response?.data?.message || 'We could not load this complaint.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const duplicates = useMemo(() => {
    if (!complaint) return []
    return findDuplicates(complaint, complaints.filter((c) => c.id !== complaint.id), 3)
  }, [complaint, complaints])

  if (loading) {
    return (
      <Card pad>
        <LoadingBlock label="Loading complaint…" />
      </Card>
    )
  }

  if (error || !complaint) {
    return (
      <Card pad>
        <ErrorState
          title="Complaint unavailable"
          text={error || 'This complaint could not be found.'}
          onRetry={() => window.location.reload()}
        />
      </Card>
    )
  }

  const category = getCategory(complaint.category)
  const CatIcon = category.icon

  return (
    <div className="stack gap-6">
      <div>
        <Link to="/citizen/complaints" className="btn btn--ghost btn--sm">
          <ArrowLeft size={15} /> Back to my complaints
        </Link>
      </div>

      <PageHeader
        eyebrow={`Reference #${String(complaint.id).slice(-6).toUpperCase()}`}
        title={complaint.title}
        subtitle={`Reported ${timeAgo(complaint.createdAt)} · ${complaint.location?.area}, ${complaint.location?.city}`}
        actions={
          <div className="row gap-2">
            <StatusChip status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>
        }
      />

      <Card>
        <CardBody>
          <StatusStepper status={complaint.status} />
        </CardBody>
      </Card>

      <div className="split--side">
        <div className="stack gap-6">
          <Card>
            <CardHead title="Issue description" icon={Layers} />
            <CardBody>
              <p className="text-sm" style={{ whiteSpace: 'pre-wrap', color: 'var(--text)' }}>
                {complaint.description}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHead
              title="Location"
              icon={MapPin}
              subtitle={`${complaint.location?.area}, ${complaint.location?.city}`}
            />
            <CardBody>
              <div className="map-shell">
                <ComplaintMap
                  complaints={[complaint]}
                  center={[complaint.location.latitude, complaint.location.longitude]}
                  zoom={15}
                  height={340}
                  showClusters={false}
                />
              </div>
              <div className="grid grid-2 mt-4">
                <KV label="Latitude" value={formatCoordinate(complaint.location.latitude, 'lat')} />
                <KV label="Longitude" value={formatCoordinate(complaint.location.longitude, 'lng')} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHead title="Tracking history" icon={History} subtitle="Every status change and assignment" />
            <CardBody>
              <StatusTimeline history={history} departmentNames={departmentNames} />
            </CardBody>
          </Card>
        </div>

        <div className="stack gap-6">
          <Card pad className="card--raised">
            <span className="eyebrow">Details</span>
            <div className="stack gap-3 mt-4">
              <KV label="Reference">
                <span className="mono row gap-1">
                  <Hash size={13} />
                  {String(complaint.id).slice(-8).toUpperCase()}
                </span>
              </KV>
              <KV label="Category">
                <span className="row gap-2">
                  <CatIcon size={14} aria-hidden="true" />
                  {category.label}
                </span>
              </KV>
              <KV label="Status" value={<StatusChip status={complaint.status} />} />
              <KV label="Priority" value={<PriorityBadge priority={complaint.priority} />} />
              <KV
                label="Department"
                value={
                  complaint.assignedDepartmentId
                    ? departmentNames[complaint.assignedDepartmentId] || 'Assigned'
                    : 'Not assigned yet'
                }
              />
              <KV
                label="Reported"
                value={
                  <span className="row gap-1">
                    <Calendar size={13} />
                    {formatDate(complaint.createdAt)}
                  </span>
                }
              />
              <KV
                label="Last updated"
                value={
                  <span className="row gap-1">
                    <RefreshCw size={13} />
                    {formatDateTime(complaint.updatedAt)}
                  </span>
                }
              />
            </div>
          </Card>

          <Card pad>
            <span className="eyebrow row gap-2">
              <Copy size={14} aria-hidden="true" /> Similar reports
            </span>
            {duplicates.length === 0 ? (
              <p className="text-sm text-muted mt-3">
                No similar reports found among your complaints.
              </p>
            ) : (
              <div className="stack gap-3 mt-4">
                {duplicates.map((d) => (
                  <Link
                    key={d.complaint.id}
                    to={`/citizen/complaints/${d.complaint.id}`}
                    className="row between gap-3"
                  >
                    <span style={{ minWidth: 0 }}>
                      <span className="text-sm fw-600 text-strong clamp-2" style={{ display: 'block' }}>
                        {d.complaint.title}
                      </span>
                      <span className="text-xs text-muted">
                        {Math.round(d.score * 100)}% match
                      </span>
                    </span>
                    <StatusChip status={d.complaint.status} />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {!complaint.assignedDepartmentId && complaint.status !== 'rejected' && (
            <Card pad>
              <span className="eyebrow row gap-2">
                <Building2 size={14} aria-hidden="true" /> What happens next
              </span>
              <p className="text-sm text-muted mt-2">
                Your complaint is queued for verification. Once verified, it will be assigned to the
                responsible department and you'll be notified.
              </p>
            </Card>
          )}

          {complaint.status === 'submitted' && history.length <= 1 && (
            <EmptyState
              title="Awaiting review"
              text="The civic team has received your report."
            />
          )}
        </div>
      </div>
    </div>
  )
}
