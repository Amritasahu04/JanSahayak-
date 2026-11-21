import {
  Target,
  Eye,
  ShieldCheck,
  Users,
  LineChart,
  Scale,
  MapPinned,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button.jsx'

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Transparency by default',
    text: 'Every complaint carries a public, auditable timeline — no silent closures, no lost reports.',
  },
  {
    icon: Scale,
    title: 'Accountable ownership',
    text: 'Clear routing to the department responsible, with status rules that cannot be skipped.',
  },
  {
    icon: Users,
    title: 'Citizen-first',
    text: 'A guided reporting flow that respects people’s time and keeps them informed end to end.',
  },
  {
    icon: MapPinned,
    title: 'Evidence over guesswork',
    text: 'Geospatial intelligence and severity scoring help teams act on real hotspots.',
  },
]

const FACTS = [
  { value: '7', label: 'Civic categories' },
  { value: '4', label: 'Workflow stages' },
  { value: '100%', label: 'Status transparency' },
  { value: '24/7', label: 'Complaint intake' },
]

const PRINCIPLES = [
  'Reports are verified before they are actioned.',
  'Assignments respect each department’s supported categories.',
  'Status moves only through the approved resolution flow.',
  'Citizens are notified on every meaningful change.',
]

export default function About() {
  return (
    <>
      <section className="section">
        <div className="container">
          <div className="about-grid">
            <div>
              <span className="pill-eyebrow">
                <Sparkles size={14} /> About JanSahayak
              </span>
              <h1 className="mt-4" style={{ fontSize: 'clamp(2rem, 3.6vw, var(--fs-4xl))' }}>
                Civic intelligence that closes the loop between citizens and government.
              </h1>
              <p className="text-muted mt-5" style={{ fontSize: 'var(--fs-lg)' }}>
                JanSahayak is a Civic Intelligence &amp; Public Grievance Monitoring Platform.
                It gives residents a single, structured way to report local problems — and gives
                civic teams the intelligence to verify, prioritise and resolve them.
              </p>
              <p className="text-muted mt-4">
                Instead of complaints disappearing into a queue, JanSahayak treats each report as
                a tracked case: categorised, scored, routed to the right department, and followed
                through a transparent status workflow until it is resolved.
              </p>

              <div className="value-list mt-8">
                {VALUES.map((v) => (
                  <article className="value" key={v.title}>
                    <span className="value__icon">
                      <v.icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <h4>{v.title}</h4>
                      <p>{v.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <aside className="stack gap-6">
              <div className="about-facts">
                {FACTS.map((f) => (
                  <div className="fact" key={f.label}>
                    <b>{f.value}</b>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>

              <div className="card card--pad card--raised">
                <span className="eyebrow">Our mission</span>
                <h3 className="mt-2 row gap-2">
                  <Target size={18} aria-hidden="true" /> Make every complaint count
                </h3>
                <p className="text-sm text-muted mt-2">
                  We believe civic trust is built when citizens can see their report move. Our
                  mission is to make municipal responsiveness measurable, visible and fair.
                </p>
              </div>

              <div className="card card--pad card--raised">
                <span className="eyebrow">Our vision</span>
                <h3 className="mt-2 row gap-2">
                  <Eye size={18} aria-hidden="true" /> Data-driven local governance
                </h3>
                <p className="text-sm text-muted mt-2">
                  A city where recurring issues are predicted before they escalate, and where
                  department performance is transparent to everyone.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <LineChart size={14} /> How we operate
            </span>
            <h2>Principles baked into the platform</h2>
            <p>These rules are enforced by the system, not left to chance.</p>
          </div>

          <div className="grid grid-2" style={{ alignItems: 'stretch' }}>
            {PRINCIPLES.map((p, i) => (
              <div className="value" key={p}>
                <span className="value__icon" style={{ background: 'var(--blue-50)', color: 'var(--blue-600)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-strong fw-600" style={{ fontSize: 'var(--fs-base)' }}>
                    {p}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <h2>Ready to make your neighbourhood better?</h2>
            <p>
              Create an account to report issues, track their progress and help your city act on
              the problems that matter most.
            </p>
            <div className="cta-band__actions">
              <Button to="/register" variant="primary" size="lg" iconRight={ArrowRight}>
                Create an account
              </Button>
              <Link to="/how-it-works" className="btn btn--outline-inverse btn--lg">
                How it works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
