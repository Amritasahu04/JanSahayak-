import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, ShieldCheck, MapPinned, BarChart3, Check } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { Input } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Alert } from '../../components/ui/Feedback.jsx'
import { Brand } from '../../components/layout/Brand.jsx'
import { validateLogin, hasErrors } from '../../lib/validators.js'
import { DEMO_ACCOUNTS } from '../../lib/constants.js'

const ASIDE_POINTS = [
  { icon: ShieldCheck, text: 'Transparent, auditable complaint timelines' },
  { icon: MapPinned, text: 'Geospatial hotspots and heatmaps' },
  { icon: BarChart3, text: 'Analytics on resolution and performance' },
]

const DEMO_LIST = [
  { key: 'citizen', label: 'Citizen account', ...DEMO_ACCOUNTS.citizen },
  { key: 'admin', label: 'Administrator account', ...DEMO_ACCOUNTS.admin },
]

export default function Login() {
  const { login, normalizeError } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (key) => (e) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }))

  const fillDemo = (account) => {
    setValues({ email: account.email, password: account.password })
    setErrors({})
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const next = validateLogin(values)
    setErrors(next)
    if (hasErrors(next)) return

    setSubmitting(true)
    try {
      const profile = await login({ email: values.email.trim(), password: values.password })
      toast.success(`Welcome back, ${profile.name.split(' ')[0]}`)
      const redirectTo = location.state?.from?.pathname || (profile.role === 'admin' ? '/admin' : '/citizen')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const normalized = normalizeError(err)
      const message = normalized?.message || 'Unable to sign in. Please try again.'
      if (normalized?.fieldErrors && Object.keys(normalized.fieldErrors).length) {
        setErrors(normalized.fieldErrors)
      }
      setFormError(message)
      toast.error('Sign in failed', message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Brand inverse to="/" />
        <div>
          <h2>Welcome back to JanSahayak</h2>
          <p>
            Sign in to file complaints, follow their progress and explore civic intelligence for
            your city.
          </p>
          <div className="auth__points">
            {ASIDE_POINTS.map((p) => (
              <div className="auth__point" key={p.text}>
                <p.icon size={18} aria-hidden="true" />
                <span>{p.text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs" style={{ color: 'rgba(148,163,184,.85)' }}>
          Civic Intelligence &amp; Public Grievance Monitoring
        </p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <div className="mb-6">
            <Brand to="/" compact />
          </div>

          <h1 className="auth__title">Sign in</h1>
          <p className="auth__sub">Enter your credentials to access your dashboard.</p>

          {formError && (
            <div className="mt-5">
              <Alert tone="error" title="Could not sign in">
                {formError}
              </Alert>
            </div>
          )}

          <form className="stack gap-5 mt-6" onSubmit={handleSubmit} noValidate>
            <Input
              label="Email address"
              type="email"
              required
              icon={Mail}
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={setField('email')}
              error={errors.email}
            />
            <Input
              label="Password"
              type="password"
              required
              icon={Lock}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={values.password}
              onChange={setField('password')}
              error={errors.password}
            />

            <Button type="submit" variant="primary" block loading={submitting} icon={LogIn}>
              Sign in
            </Button>
          </form>

          <div className="demo-accounts">
            <span className="text-xs text-muted fw-600">Demo accounts — click to autofill</span>
            {DEMO_LIST.map((acc) => (
              <button
                key={acc.key}
                type="button"
                className="demo-account"
                onClick={() => fillDemo(acc)}
              >
                <span className="icon-tile icon-tile--sm icon-tile--blue">
                  <Check size={15} aria-hidden="true" />
                </span>
                <span className="grow">
                  <b>{acc.label}</b>
                  <span>
                    {acc.email} · {acc.password}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <p className="auth__switch">
            New to JanSahayak? <Link to="/register">Create an account</Link>
          </p>
          <p className="auth__switch">
            <Link to="/">← Back to home</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
