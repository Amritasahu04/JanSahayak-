import {
  ArrowRight,
  ShieldCheck,
  MapPinned,
  Sparkles,
  BarChart3,
  BellRing,
  Users,
  FileText,
  Search,
  Wrench,
  BadgeCheck,
  Radar,
  Layers,
  Gauge,
  Building2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { CATEGORIES } from '../../lib/constants.js'

const FEATURES = [
  {
    icon: FileText,
    title: 'Report in minutes',
    text: 'File a civic complaint with location, category and photos. Everything is captured in one guided flow.',
  },
  {
    icon: Layers,
    title: 'Smart categorisation',
    text: 'Descriptions are analysed to suggest the right category and severity so nothing slips through.',
  },
  {
    icon: Radar,
    title: 'Live tracking',
    text: 'Follow every status change — acknowledged, in progress, resolved — with a full audit timeline.',
  },
  {
    icon: MapPinned,
    title: 'Geospatial intelligence',
    text: 'Complaints plotted on a city map with clustering and heatmaps to reveal problem hotspots.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & reporting',
    text: 'Trends, category mix, resolution rates and department performance — exportable in one click.',
  },
  {
    icon: ShieldCheck,
    title: 'Accountable workflow',
    text: 'Verification and department assignment enforce a transparent, rules-based resolution process.',
  },
]

const STEPS = [
  {
    icon: FileText,
    title: 'Submit a complaint',
    text: 'Describe the issue, choose a category and pin the exact location on the map.',
  },
  {
    icon: Search,
    title: 'Verification',
    text: 'The civic team reviews, scores severity and routes the complaint to the right department.',
  },
  {
    icon: Wrench,
    title: 'Action on the ground',
    text: 'The assigned department works the issue and updates progress in real time.',
  },
  {
    icon: BadgeCheck,
    title: 'Resolution',
    text: 'Once fixed, the complaint is marked resolved and the citizen is notified instantly.',
  },
]

export default function Landing() {
  const { isAuthenticated, homePath } = useAuth()
  const displayCategories = CATEGORIES.filter((c) => c.value !== 'other')

  return (
    <>
      {/* ---------------------------------- Hero ---------------------------------- */}
      <section className="hero">
        <div className="container hero__inner">
          <div>
            <span className="hero__badge">
              <span className="dot" />
              Civic Intelligence &amp; Public Grievance Monitoring
            </span>
            <h1 className="hero__title">
              Your city, <em>heard and resolved</em>.
            </h1>
            <p className="hero__lead">
              JanSahayak connects citizens with the departments accountable for local
              issues — turning everyday reports into tracked, measurable civic action with
              geospatial intelligence and clear analytics.
            </p>
            <div className="hero__actions">
              {isAuthenticated ? (
                <Button to={homePath} variant="primary" size="lg" iconRight={ArrowRight}>
                  Go to dashboard
                </Button>
              ) : (
                <Button to="/register" variant="primary" size="lg" iconRight={ArrowRight}>
                  Report an issue
                </Button>
              )}
              <Button to="/how-it-works" variant="inverse" size="lg" icon={Sparkles}>
                See how it works
              </Button>
            </div>

            <div className="hero__stats">
              <div className="hero__stat">
                <b>7</b>
                <span>Civic categories tracked</span>
              </div>
              <div className="hero__stat">
                <b>24/7</b>
                <span>Complaint intake</span>
              </div>
              <div className="hero__stat">
                <b>100%</b>
                <span>Status transparency</span>
              </div>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__float hero__float--a">
              <div className="hero__float__label">Avg. first response</div>
              <div className="hero__float__value">18 hrs</div>
            </div>
            <div className="hero__float hero__float--b">
              <div className="hero__float__label">Geospatial</div>
              <div className="hero__float__value">Hotspot map</div>
            </div>

            <div className="hero__glass">
              <div className="preview">
                <div className="preview__rail" aria-hidden="true">
                  <i />
                  <i className="is-active" />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="preview__main">
                  <div className="preview__kpis">
                    <div className="preview__kpi">
                      <b>Reported</b>
                      <span>Intake</span>
                    </div>
                    <div className="preview__kpi">
                      <b>In&nbsp;Progress</b>
                      <span>Action</span>
                    </div>
                    <div className="preview__kpi">
                      <b>Resolved</b>
                      <span>Closed</span>
                    </div>
                  </div>
                  <div className="preview__bars" aria-hidden="true">
                    {[42, 68, 55, 84, 61, 92, 74, 58].map((h, i) => (
                      <span key={i} style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------- Features -------------------------------- */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <Gauge size={14} /> Built for accountable governance
            </span>
            <h2>One platform from report to resolution</h2>
            <p>
              Every civic issue follows a transparent, auditable path — with intelligence
              layered on top to help teams act faster and smarter.
            </p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((f) => (
              <article className="feature" key={f.title}>
                <span className="feature__icon">
                  <f.icon size={22} aria-hidden="true" />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Categories ------------------------------- */}
      <section className="section section--alt">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <Building2 size={14} /> What you can report
            </span>
            <h2>Civic issues, neatly organised</h2>
            <p>
              From potholes to power outages, each report is classified so it reaches the
              department that can fix it.
            </p>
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

      {/* ------------------------------ How it works ------------------------------ */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="pill-eyebrow">
              <Sparkles size={14} /> The journey
            </span>
            <h2>How a complaint gets resolved</h2>
            <p>Four clear stages, visible to both citizens and the civic team.</p>
          </div>

          <div className="steps">
            {STEPS.map((step, i) => (
              <article className="step" key={step.title}>
                <span className="step__num">0{i + 1}</span>
                <span className="step__badge">
                  <step.icon size={18} aria-hidden="true" />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------- Roles ---------------------------------- */}
      <section className="section section--alt">
        <div className="container">
          <div className="grid grid-2">
            <Card pad className="card--raised">
              <span className="feature__icon">
                <Users size={22} aria-hidden="true" />
              </span>
              <h3>For citizens</h3>
              <p className="text-sm text-muted mt-2">
                Submit complaints with photos and precise locations, then track every update
                from a personal dashboard and notification centre.
              </p>
              <div className="row gap-3 mt-6 wrap">
                <Button to="/register" variant="primary" size="sm">
                  Create free account
                </Button>
                <Link to="/about" className="btn btn--ghost btn--sm">
                  Learn more <ArrowRight size={14} />
                </Link>
              </div>
            </Card>

            <Card pad className="card--raised">
              <span className="feature__icon" style={{ background: 'var(--teal-50)', color: 'var(--teal-600)' }}>
                <BellRing size={22} aria-hidden="true" />
              </span>
              <h3>For civic teams</h3>
              <p className="text-sm text-muted mt-2">
                Verify reports, assign departments, manage status and monitor city-wide
                analytics and geospatial hotspots from a single console.
              </p>
              <div className="row gap-3 mt-6 wrap">
                <Button to="/admin" variant="secondary" size="sm" icon={BarChart3}>
                  Admin console
                </Button>
                <Link to="/how-it-works" className="btn btn--ghost btn--sm">
                  View workflow <ArrowRight size={14} />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ----------------------------------- CTA ----------------------------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <h2>Spotted a civic issue? Report it today.</h2>
            <p>
              Join residents who are making their neighbourhoods safer, cleaner and better
              connected — one tracked complaint at a time.
            </p>
            <div className="cta-band__actions">
              {isAuthenticated ? (
                <Button to="/citizen/complaints/new" variant="primary" size="lg" iconRight={ArrowRight}>
                  Report an issue
                </Button>
              ) : (
                <Button to="/register" variant="primary" size="lg" iconRight={ArrowRight}>
                  Get started — it&apos;s free
                </Button>
              )}
              <Button to="/contact" variant="inverse" size="lg">
                Talk to us
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
