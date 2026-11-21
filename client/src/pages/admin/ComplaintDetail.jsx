import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Building2,
  Calendar,
  Hash,
  History,
  Layers,
  Send,
  Copy,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Ban,
} from 'lucide-react'
import {
  assignComplaint,
  getComplaint,
  getComplaintHistory,
  updateComplaintStatus,
} from '../../api/complaintApi.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { useComplaints } from '../../hooks/useComplaints.js'
import { useDepartments } from '../../hooks/useDepartments.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { getCategory, getStatus, nextStatuses } from '../../lib/constants.js'
import {
  findDuplicates,
  priorityRecommendation,
  severityScore,
} from '../../lib/intelligence.js'
import { formatDate, formatDateTime, formatCoordinate } from '../../lib/formatters.js'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, KV, ProgressBar } from '../../components/ui/Display.jsx'
import { StatusChip, PriorityBadge } from '../../components/ui/Badge.jsx'
import { Select, Textarea } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Alert, ErrorState, LoadingBlock, MockBanner } from '../../components/ui/Feedback.jsx'
import { StatusStepper } from '../../components/complaints/StatusStepper.jsx'
import { StatusTimeline } from '../../components/complaints/StatusTimeline.jsx'
import { ComplaintMap } from '../../components/map/ComplaintMap.jsx'

const LEVEL_TONE = { critical: 'red', high: 'amber', medium: 'blue', low: 'teal' }

export default function AdminComplaintDetail() {
  const { id } = useParams()
  const { normalizeError } = useAuth()
  const toast = useToast()
  const { complaints } = useComplaints()
  const { departments } = useDepartments()
  const { refresh: refreshNotifications } = useNotifications()

  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [departmentId, setDepartmentId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const [note, setNote] = useState('')
  const [busyStatus, setBusyStatus] = useState('')

  const departmentNames = useMemo(
    () => Object.fromEntries(departments.map((d) => [d.id, d.name])),
    [departments],
  )

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [c, h] = await Promise.all([
        getComplaint(id),
        getComplaintHistory(id).catch(() => []),
      ])
      setComplaint(c)
      setHistory(h || [])
      setDepartmentId(c.assignedDepartmentId || '')
    } catch (err) {
      setError(normalizeError(err).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([getComplaint(id), getComplaintHistory(id).catch(() => [])])
      .then(([c, h]) => {
        if (!active) return
        setComplaint(c)
        setHistory(h || [])
        setDepartmentId(c.assignedDepartmentId || '')
      })
      .catch((err) => {
        if (!active) return
        setError(normalizeError(err).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, normalizeError])

  const severity = useMemo(() => (complaint ? severityScore(complaint) : null), [complaint])
  const recommendation = useMemo(
    () => (complaint ? priorityRecommendation(complaint) : null),
    [complaint],
  )
  const duplicates = useMemo(() => {
    if (!complaint) return []
    return findDuplicates(complaint, complaints.filter((c) => c.id !== complaint.id), 5)
  }, [complaint, complaints])

  const eligibleDepartments = useMemo(() => {
    if (!complaint) return []
    return departments.filter(
      (d) =>
        d.isActive &&
        (!d.supportedCategories?.length || d.supportedCategories.includes(complaint.category)),
    )
  }, [departments, complaint])

  const allowedNext = complaint ? nextStatuses(complaint.status) : []

  const handleAssign = async () => {
    if (!departmentId) {
      toast.warn('Select a department', 'Choose which department should handle this complaint.')
      return
    }
    setAssigning(true)
    try {
      const updated = await assignComplaint(id, departmentId)
      setComplaint((prev) => ({ ...prev, ...updated }))
      const h = await getComplaintHistory(id).catch(() => [])
      setHistory(h || [])
      refreshNotifications()
      toast.success('Department assigned', `Routed to ${departmentNames[departmentId] || 'department'}.`)
    } catch (err) {
      toast.error('Assignment failed', normalizeError(err).message)
    } finally {
      setAssigning(false)
    }
  }

  const handleStatus = async (status) => {
    setBusyStatus(status)
    try {
      const updated = await updateComplaintStatus(id, status, note)
      setComplaint((prev) => ({ ...prev, ...updated }))
      setNote('')
      const h = await getComplaintHistory(id).catch(() => [])
      setHistory(h || [])
      refreshNotifications()
      toast.success(`Marked ${getStatus(status).label.toLowerCase()}`, 'The citizen has been notified.')
    } catch (err) {
      toast.error('Could not update status', normalizeError(err).message)
    } finally {
      setBusyStatus('')
    }
  }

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
          onRetry={load}
        />
      </Card>
    )
  }

  const category = getCategory(complaint.category)
  const CatIcon = category.icon

  return (
    <div className="stack gap-6">
      <div>
        <Link to="/admin/complaints" className="btn btn--ghost btn--sm">
          <ArrowLeft size={15} /> Back to complaints
        </Link>
      </div>

      <PageHeader
        eyebrow={`Reference #${String(complaint.id).slice(-6).toUpperCase()}`}
        title={complaint.title}
        subtitle={`${complaint.location?.area}, ${complaint.location?.city} · filed ${formatDate(complaint.createdAt)}`}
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
            <CardHead title="Location" icon={MapPin} subtitle={complaint.location?.area} />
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
            <CardHead title="Audit trail" icon={History} subtitle="Status changes and assignments" />
            <CardBody>
              <StatusTimeline history={history} departmentNames={departmentNames} />
            </CardBody>
          </Card>
        </div>

        <div className="stack gap-6">
          {/* ---------------------------- Status actions ---------------------------- */}
          <Card pad className="card--raised">
            <span className="eyebrow">Manage status</span>
            {allowedNext.length === 0 ? (
              <div className="mt-4">
                <Alert tone="info">
                  This complaint is in a terminal state (<strong>{getStatus(complaint.status).label}</strong>) and
                  cannot change further.
                </Alert>
              </div>
            ) : (
              <div className="stack gap-4 mt-4">
                <Textarea
                  label="Note (optional)"
                  rows={2}
                  placeholder="Add context for the citizen — e.g. inspection booked."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className="stack gap-2">
                  {allowedNext.map((status) => {
                    const meta = getStatus(status)
                    const Icon = status === 'rejected' ? Ban : status === 'resolved' ? CheckCircle2 : meta.icon
                    return (
                      <Button
                        key={status}
                        variant={status === 'rejected' ? 'danger' : status === 'resolved' ? 'teal' : 'primary'}
                        block
                        icon={Icon}
                        loading={busyStatus === status}
                        onClick={() => handleStatus(status)}
                      >
                        Mark as {meta.label}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}
          </Card>

          {/* ---------------------------- Assignment ---------------------------- */}
          <Card pad>
            <span className="eyebrow row gap-2">
              <Building2 size={14} aria-hidden="true" /> Department assignment
            </span>
            <div className="mt-4 stack gap-3">
              <Select
                label="Assign to"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                options={eligibleDepartments.map((d) => ({ value: d.id, label: d.name }))}
                placeholder={eligibleDepartments.length ? 'Select a department' : 'No eligible departments'}
              />
              <p className="text-xs text-muted">
                Only active departments that support the <strong>{category.short}</strong> category
                can be assigned.
              </p>
              <Button
                variant="secondary"
                block
                icon={Send}
                loading={assigning}
                disabled={!departmentId || departmentId === complaint.assignedDepartmentId}
                onClick={handleAssign}
              >
                {complaint.assignedDepartmentId ? 'Reassign department' : 'Assign department'}
              </Button>
              {complaint.assignedDepartmentId && (
                <p className="text-xs text-muted">
                  Currently: <strong>{departmentNames[complaint.assignedDepartmentId] || 'Assigned'}</strong>
                </p>
              )}
            </div>
          </Card>

          {/* ------------------------- Intelligence signals ------------------------- */}
          <Card pad>
            <span className="eyebrow row gap-2">
              <Gauge size={14} aria-hidden="true" /> Intelligence
            </span>
            <div className="row between gap-3 mt-4">
              <span className="text-sm fw-600 text-strong">Severity</span>
              <span className={`badge badge--${LEVEL_TONE[severity.level]}`}>
                {severity.score}/100 · {severity.level}
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar value={severity.score} tone={LEVEL_TONE[severity.level]} thin />
            </div>

            <div className="row between gap-3 mt-5">
              <span className="text-sm fw-600 text-strong">Recommended priority</span>
              <PriorityBadge priority={recommendation.priority} />
            </div>
            <ul className="text-xs text-muted mt-3" style={{ paddingLeft: 18, listStyle: 'disc' }}>
              {recommendation.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <div className="mt-4">
              <MockBanner>
                Severity and priority are computed locally from complaint attributes — they are
                recommendations, not backend values.
              </MockBanner>
            </div>
          </Card>

          {/* ---------------------------- Duplicates ---------------------------- */}
          <Card pad>
            <span className="eyebrow row gap-2">
              <Copy size={14} aria-hidden="true" /> Possible duplicates
            </span>
            {duplicates.length === 0 ? (
              <p className="text-sm text-muted mt-3">No similar complaints detected.</p>
            ) : (
              <div className="stack gap-3 mt-4">
                {duplicates.map((d) => (
                  <Link
                    key={d.complaint.id}
                    to={`/admin/complaints/${d.complaint.id}`}
                    className="dup-item"
                  >
                    <span className="score-ring" style={{ background: 'var(--blue-50)', color: 'var(--blue-700)' }}>
                      {Math.round(d.score * 100)}%
                    </span>
                    <span className="grow" style={{ minWidth: 0 }}>
                      <span className="text-sm fw-600 text-strong clamp-2" style={{ display: 'block' }}>
                        {d.complaint.title}
                      </span>
                      <span className="text-xs text-muted">
                        {d.reasons.slice(0, 2).join(' · ')}
                      </span>
                    </span>
                    <StatusChip status={d.complaint.status} />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card pad>
            <span className="eyebrow row gap-2">
              <AlertTriangle size={14} aria-hidden="true" /> Verification checklist
            </span>
            <ul className="stack gap-2 mt-3 text-sm text-muted" style={{ listStyle: 'none' }}>
              <li className="row gap-2">
                <CheckCircle2 size={15} color="var(--teal-600)" /> Confirm the issue is genuine and
                in scope
              </li>
              <li className="row gap-2">
                <XCircle size={15} color="var(--st-rejected)" /> Reject duplicates or invalid
                reports
              </li>
              <li className="row gap-2">
                <Building2 size={15} color="var(--blue-600)" /> Assign the correct department
              </li>
            </ul>
            <div className="divider" style={{ margin: 'var(--sp-4) 0' }} />
            <div className="stack gap-2">
              <KV label="Reference" value={<span className="mono row gap-1"><Hash size={13} />{String(complaint.id).slice(-8).toUpperCase()}</span>} />
              <KV label="Category" value={<span className="row gap-2"><CatIcon size={14} />{category.label}</span>} />
              <KV label="Filed" value={<span className="row gap-1"><Calendar size={13} />{formatDate(complaint.createdAt)}</span>} />
              <KV label="Updated" value={formatDateTime(complaint.updatedAt)} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
