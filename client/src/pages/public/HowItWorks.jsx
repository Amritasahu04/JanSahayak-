import {
  UserPlus,
  FileText,
  Search,
  Building2,
  Wrench,
  BadgeCheck,
  BellRing,
  ArrowRight,
  MapPinned,
  Layers,
  BarChart3,
} from 'lucide-react'
import { Button } from '../../components/ui/Button.jsx'
import { CATEGORIES, STATUSES, PRIORITIES } from '../../lib/constants.js'

const JOURNEY = [
  {
    icon: UserPlus,
    title: 'Create your account',
    text: 'Register as a citizen in seconds. Your account keeps every report and update in one place.',
    forWhom: 'Citizen',
  },
  {
    icon: FileText,
    title: 'Submit a complaint',
    text: 'Describe the issue, pick a category, attach photos and pin the exact location on the map.',
    forWhom: 'Citizen',
  },
  {
    icon: Search,
    title: 'Verification & scoring',
    text: 'The civic team reviews the report, scores its severity and recommends a priority.',
    forWhom: 'Civic team',
  },
  {
    icon: Building2,
    title: 'Department assignment',
    text: 'The complaint is routed to a department that supports its category — with a record of who assigned it.',
    forWhom: 'Civic team',
  },
  {
    icon: Wrench,
    title: 'Work in progress',
    text: 'The assigned department acts on the ground and moves the complaint into progress.',
    forWhom: 'Department',
  },
  {
    icon: BadgeCheck,
    title: 'Resolution & notification',
    text: 'Once fixed, the complaint is resolved and the citizen is notified instantly.',
    forWhom: 'Everyone',
  },
]

const STATUS_MEANING = [
  { value: 'submitted', note: 'Received and queued for review.' },
  { value: 'acknowledged', note: 'Verified as valid by the civic team.' },
  { value: 'in_progress', note: 'Work has started on the ground.' },
  { value: 'resolved', note: 'The issue has been fixed and closed.' },
  { value: 'rejected', note: 'Not actionable — duplicate, invalid or out of scope.' },
]

export default function HowItWorks() {
  const displayCategories = CATEGORIES.filter((c) => c.value !== 'other')

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <Layers size={14} /> The journey
            </span>
            <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, var(--fs-4xl))' }}>
              From a citizen’s report to a resolved case
            </h1>
            <p>
              JanSahayak follows a clear, rules-based pipeline so nothing is lost and everyone
              knows what happens next.
            </p>
          </div>

          <div className="steps" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {JOURNEY.map((step, i) => (
              <article className="step" key={step.title}>
                <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="step__badge">
                  <step.icon size={18} aria-hidden="true" />
                </span>
                <span className="badge badge--blue mt-4" style={{ alignSelf: 'flex-start' }}>
                  {step.forWhom}
                </span>
                <h3 className="mt-3">{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <BadgeCheck size={14} /> Status workflow
            </span>
            <h2>What each status means</h2>
            <p>
              Complaints can only move forward through approved transitions — so a status always
              reflects reality.
            </p>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="stack gap-4">
              {STATUS_MEANING.map((s) => {
                const meta = STATUSES.find((x) => x.value === s.value)
                const Icon = meta.icon
                return (
                  <div className="value" key={s.value}>
                    <span className={`status-chip status-chip--${s.value}`}>
                      <Icon size={14} aria-hidden="true" />
                      {meta.label}
                    </span>
                    <div>
                      <p className="text-sm text-muted">{s.note}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="card card--pad card--raised">
              <span className="eyebrow">Resolution flow</span>
              <h3 className="mt-2">Submitted → Resolved</h3>
              <div className="stack gap-3 mt-5">
                {['submitted', 'acknowledged', 'in_progress', 'resolved'].map((step, i, arr) => {
                  const meta = STATUSES.find((x) => x.value === step)
                  return (
                    <div key={step} className="row gap-3">
                      <span className={`status-chip status-chip--${step}`}>
                        <meta.icon size={14} aria-hidden="true" />
                        {meta.label}
                      </span>
                      {i < arr.length - 1 && <ArrowRight size={14} className="text-muted" aria-hidden="true" />}
                    </div>
                  )
                })}
              </div>
              <p className="text-xs text-muted mt-5">
                Complaints can be rejected at any active stage. Resolved and rejected are terminal
                states.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <BarChart3 size={14} /> Priorities
            </span>
            <h2>Issues are prioritised, not queued blindly</h2>
            <p>
              Severity scoring recommends a priority so urgent, safety-critical problems surface
              first.
            </p>
          </div>

          <div className="grid grid-4">
            {PRIORITIES.map((p) => (
              <div className="card card--pad" key={p.value}>
                <span className={`badge badge--${p.tone}`}>{p.label}</span>
                <p className="text-sm text-muted mt-3">
                  {p.value === 'critical' && 'Immediate danger or wide impact — act first.'}
                  {p.value === 'high' && 'Significant disruption affecting many residents.'}
                  {p.value === 'normal' && 'Standard civic issue handled in the usual queue.'}
                  {p.value === 'low' && 'Minor or cosmetic issue with limited impact.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <MapPinned size={14} /> Coverage
            </span>
            <h2>What you can report</h2>
            <p>Six core categories, mapped to the departments that resolve them.</p>
          </div>

          <div className="cat-strip">
            {displayCategories.map((cat) => {
              const Icon = cat.icon
              return (
                <div className="cat-tile" key={cat.value}>
                  <span className={`cat-tile__icon icon-tile icon-tile--${cat.tone === 'slate' ? 'blue' : cat.tone}`}>
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <b>{cat.short}</b>
                  <span>{cat.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <h2>Your first report is a few clicks away</h2>
            <p>
              Register, describe the issue and we’ll take it from there — with updates at every
              step.
            </p>
            <div className="cta-band__actions">
              <Button to="/register" variant="primary" size="lg" icon={BellRing}>
                Get started
              </Button>
              <Button to="/contact" variant="inverse" size="lg">
                Ask a question
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
