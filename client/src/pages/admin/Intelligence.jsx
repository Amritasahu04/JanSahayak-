import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  Copy,
  Repeat,
  Gauge,
  ListOrdered,
  Tags,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Search,
} from 'lucide-react'
import { useComplaints } from '../../hooks/useComplaints.js'
import {
  buildInsights,
  detectRecurring,
  findDuplicates,
  priorityRecommendation,
  severityScore,
  suggestCategory,
} from '../../lib/intelligence.js'
import { getCategory } from '../../lib/constants.js'
import { truncate, formatDate } from '../../lib/formatters.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard, ProgressBar, SectionTitle } from '../../components/ui/Display.jsx'
import { Textarea, Select } from '../../components/ui/Form.jsx'
import { Badge, PriorityBadge, CategoryBadge } from '../../components/ui/Badge.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { Alert, EmptyState, ErrorState, MockBanner } from '../../components/ui/Feedback.jsx'

const TONE_ICON = { warn: AlertTriangle, error: AlertTriangle, info: Sparkles, success: CheckCircle2 }
const LEVEL_TONE = { critical: 'red', high: 'amber', medium: 'blue', low: 'teal' }
const INTENSITY_TONE = { high: 'red', medium: 'amber', low: 'slate' }

function ScoreRing({ value }) {
  const pct = Math.round(value * 100)
  const color = pct >= 70 ? '#dc2626' : pct >= 50 ? '#d97706' : '#2563eb'
  return (
    <span
      className="score-ring"
      style={{ background: `conic-gradient(${color} ${pct}%, var(--bg-inset) ${pct}%)` }}
    >
      <span
        style={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          background: 'var(--bg-surface)',
          display: 'grid',
          placeItems: 'center',
          fontSize: 'var(--fs-xs)',
        }}
      >
        {pct}%
      </span>
    </span>
  )
}

export default function Intelligence() {
  const { complaints, loading, error, reload } = useComplaints()
  const [dupId, setDupId] = useState('')
  const [sampleText, setSampleText] = useState('')

  const insights = useMemo(() => buildInsights(complaints), [complaints])
  const recurring = useMemo(() => detectRecurring(complaints), [complaints])

  const triage = useMemo(
    () =>
      complaints
        .filter((c) => ['submitted', 'acknowledged', 'in_progress'].includes(c.status))
        .map((c) => ({ complaint: c, rec: priorityRecommendation(c) }))
        .sort((a, b) => b.rec.score - a.rec.score)
        .slice(0, 8),
    [complaints],
  )

  const target = useMemo(
    () => complaints.find((c) => c.id === dupId) || null,
    [complaints, dupId],
  )
  const duplicates = useMemo(
    () => (target ? findDuplicates(target, complaints) : []),
    [target, complaints],
  )

  const suggestion = useMemo(() => suggestCategory(sampleText), [sampleText])

  const criticalCount = complaints.filter(
    (c) => priorityRecommendation(c).priority === 'critical',
  ).length
  const highSeverity = complaints.filter((c) => severityScore(c).level === 'critical').length

  if (error) {
    return (
      <Card pad>
        <ErrorState title="Could not load intelligence data" text={error} onRetry={reload} />
      </Card>
    )
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Civic intelligence"
        subtitle="Heuristics that surface duplicates, severity, priority and recurring civic issues."
      />

      <MockBanner>
        All signals on this page are computed in the browser with transparent client-side
        heuristics (text similarity, keyword matching and age-based scoring). No external AI
        service or backend intelligence endpoint is connected.
      </MockBanner>

      <div className="grid grid-4">
        <StatCard label="Signals detected" value={insights.length} icon={Sparkles} tone="blue" />
        <StatCard label="Critical priority" value={criticalCount} icon={ListOrdered} tone="red" hint="Recommended triage first" />
        <StatCard label="High severity" value={highSeverity} icon={Gauge} tone="amber" />
        <StatCard label="Recurring hotspots" value={recurring.length} icon={Repeat} tone="teal" />
      </div>

      <div>
        <SectionTitle icon={Sparkles}>Civic insights</SectionTitle>
        <div className="mt-4">
          {loading ? (
            <SkeletonRows rows={3} />
          ) : insights.length === 0 ? (
            <Card pad>
              <EmptyState
                icon={CheckCircle2}
                title="No standout signals"
                text="Once complaints accumulate, notable patterns will surface here."
              />
            </Card>
          ) : (
            <div className="grid grid-2">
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
        </div>
      </div>

      <div className="split--side">
        <Card>
          <CardHead
            title="Priority triage queue"
            subtitle="Active complaints ranked by recommended priority"
            icon={ListOrdered}
          />
          <CardBody>
            {loading ? (
              <SkeletonRows rows={6} />
            ) : triage.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="Nothing in the queue" text="No active complaints right now." />
            ) : (
              <div className="stack gap-4">
                {triage.map(({ complaint, rec }) => (
                  <div className="stack gap-2" key={complaint.id}>
                    <div className="row between gap-3 wrap">
                      <Link
                        to={`/admin/complaints/${complaint.id}`}
                        className="text-sm fw-700 text-strong ellipsis"
                      >
                        {truncate(complaint.title, 58)}
                      </Link>
                      <span className="row gap-2">
                        <Badge tone={LEVEL_TONE[rec.severity.level]} dot>
                          {rec.severity.level}
                        </Badge>
                        <PriorityBadge priority={rec.priority} />
                      </span>
                    </div>
                    <ProgressBar
                      value={rec.score}
                      thin
                      tone={rec.priority === 'critical' ? 'red' : rec.priority === 'high' ? 'amber' : 'blue'}
                    />
                    <span className="text-xs text-muted">
                      {complaint.location?.area || 'Unknown area'} ·{' '}
                      {rec.reasons[0] || `Score ${rec.score}/100`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <div className="stack gap-6">
          <Card>
            <CardHead
              title="Severity scoring"
              subtitle="How the top item breaks down"
              icon={Gauge}
            />
            <CardBody>
              {loading ? (
                <SkeletonRows rows={3} />
              ) : triage.length === 0 ? (
                <p className="text-sm text-muted">No active complaint to score.</p>
              ) : (
                (() => {
                  const { complaint, rec } = triage[0]
                  return (
                    <div className="stack gap-4">
                      <div className="row between gap-3">
                        <span className="text-sm fw-700 text-strong ellipsis">{truncate(complaint.title, 40)}</span>
                        <Badge tone={LEVEL_TONE[rec.severity.level]} dot>
                          {rec.severity.score}/100
                        </Badge>
                      </div>
                      {rec.severity.factors.map((f) => (
                        <div className="factor-bar" key={f.label}>
                          <span className="text-muted">{f.label}</span>
                          <ProgressBar value={Math.min(100, f.value)} thin tone="blue" />
                          <span className="tabular fw-700">{Math.round(f.value)}</span>
                        </div>
                      ))}
                    </div>
                  )
                })()
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHead
              title="Intelligent categorization"
              subtitle="Paste complaint text to preview a category suggestion"
              icon={Tags}
            />
            <CardBody className="stack gap-4">
              <Textarea
                label="Complaint text"
                rows={3}
                placeholder="e.g. Large pothole near the school gate causing accidents at night…"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
              />
              {suggestion.confidence > 0 && sampleText.trim() ? (
                <div className="stack gap-3">
                  <div className="row between gap-3">
                    <CategoryBadge category={suggestion.category} />
                    <span className="text-xs text-muted tabular">
                      {Math.round(suggestion.confidence * 100)}% match
                    </span>
                  </div>
                  <ProgressBar value={suggestion.confidence * 100} thin tone="teal" />
                  {suggestion.keywords.length > 0 && (
                    <div className="row gap-2 wrap">
                      {suggestion.keywords.map((k) => (
                        <span className="tag" key={k}>
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Enter some text to see the suggested civic category and matched keywords.
                </p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHead
          title="Duplicate detection"
          subtitle="Compare a complaint against others for likely repeats"
          icon={Copy}
        />
        <CardBody className="stack gap-4">
          <Select
            label="Select a complaint"
            value={dupId}
            onChange={(e) => setDupId(e.target.value)}
            placeholder="Choose a complaint to analyse…"
            options={complaints.map((c) => ({
              value: c.id,
              label: `${truncate(c.title, 64)}${c.location?.area ? ` — ${c.location.area}` : ''}`,
            }))}
          />

          {!target ? (
            <div className="stack gap-2">
              <span className="row gap-2 text-sm text-muted">
                <Search size={15} aria-hidden="true" /> Pick a complaint to scan for duplicates.
              </span>
            </div>
          ) : duplicates.length === 0 ? (
            <Alert tone="success" title="No likely duplicates">
              This complaint does not closely resemble any other report.
            </Alert>
          ) : (
            <div className="stack gap-3">
              {duplicates.map((d) => (
                <div className="dup-item" key={d.complaint.id}>
                  <ScoreRing value={d.score} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <Link
                      to={`/admin/complaints/${d.complaint.id}`}
                      className="text-sm fw-700 text-strong"
                    >
                      {truncate(d.complaint.title, 62)}
                    </Link>
                    <p className="text-xs text-muted mt-1">
                      {getCategory(d.complaint.category).short} ·{' '}
                      {d.complaint.location?.area || 'Unknown area'}
                      {Number.isFinite(d.distanceKm) && d.distanceKm > 0
                        ? ` · ${d.distanceKm.toFixed(2)} km away`
                        : ''}
                    </p>
                    <div className="row gap-2 wrap mt-2">
                      {d.reasons.map((r) => (
                        <span className="tag" key={r}>
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHead
          title="Recurring issue detection"
          subtitle="Area–category pairs reported repeatedly"
          icon={Repeat}
          actions={
            <Button to="/admin/map" variant="ghost" size="sm" iconRight={ArrowRight}>
              View on map
            </Button>
          }
        />
        <CardBody tight>
          {loading ? (
            <div style={{ padding: 'var(--sp-5)' }}>
              <SkeletonRows rows={5} />
            </div>
          ) : recurring.length === 0 ? (
            <div style={{ padding: 'var(--sp-6)' }}>
              <EmptyState
                icon={Repeat}
                title="No recurring patterns"
                text="Repeated issues in the same area will be flagged here."
              />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Category</th>
                    <th className="tabular">Reports</th>
                    <th className="tabular">Active</th>
                    <th>Intensity</th>
                    <th>Last reported</th>
                  </tr>
                </thead>
                <tbody>
                  {recurring.slice(0, 12).map((g) => (
                    <tr key={g.key}>
                      <td className="table__primary">{g.area}</td>
                      <td>
                        <CategoryBadge category={g.category} />
                      </td>
                      <td className="tabular fw-700">{g.count}</td>
                      <td className="tabular">{g.active}</td>
                      <td>
                        <Badge tone={INTENSITY_TONE[g.intensity]} dot>
                          {g.intensity}
                        </Badge>
                      </td>
                      <td className="text-sm tabular">{formatDate(g.lastReported)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
