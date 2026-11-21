import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, UserPlus, CheckCircle2, ShieldCheck, MapPinned } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { Input, Checkbox } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Alert } from '../../components/ui/Feedback.jsx'
import { Brand } from '../../components/layout/Brand.jsx'
import { validateRegister, passwordStrength, hasErrors } from '../../lib/validators.js'

const EMPTY = { name: '', email: '', password: '', confirmPassword: '', terms: false }

const PERKS = [
  'Report civic issues with photos and precise locations',
  'Track every status change on a transparent timeline',
  'Get notified the moment your complaint is resolved',
]

const STRENGTH_TONE = ['red', 'red', 'amber', 'amber', 'teal', 'teal']

export default function Register() {
  const { register, normalizeError } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (key) => (e) =>
    setValues((prev) => ({ ...prev, [key]: e.target?.checked ?? e.target.value }))

  const strength = passwordStrength(values.password)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const next = validateRegister(values)
    setErrors(next)
    if (hasErrors(next)) return

    setSubmitting(true)
    try {
      const profile = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      toast.success(`Welcome, ${profile.name.split(' ')[0]}`, 'Your account is ready.')
      const redirectTo = location.state?.from?.pathname || (profile.role === 'admin' ? '/admin' : '/citizen')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const normalized = normalizeError(err)
      if (normalized.fieldErrors && Object.keys(normalized.fieldErrors).length) {
        setErrors(normalized.fieldErrors)
      }
      setFormError(normalized.message)
      toast.error('Registration failed', normalized.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Brand inverse to="/" />
        <div>
          <h2>Join JanSahayak</h2>
          <p>
            Create your citizen account and start making your neighbourhood safer, cleaner and
            better connected.
          </p>
          <div className="auth__points">
            {PERKS.map((p) => (
              <div className="auth__point" key={p}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{p}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="row gap-4 text-xs" style={{ color: 'rgba(148,163,184,.85)' }}>
          <span className="row gap-2">
            <ShieldCheck size={14} aria-hidden="true" /> Secure &amp; private
          </span>
          <span className="row gap-2">
            <MapPinned size={14} aria-hidden="true" /> City-wide coverage
          </span>
        </div>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <div className="mb-6">
            <Brand to="/" compact />
          </div>

          <h1 className="auth__title">Create your account</h1>
          <p className="auth__sub">It takes less than a minute. No verification required to start.</p>

          {formError && (
            <div className="mt-5">
              <Alert tone="error" title="Could not create account">
                {formError}
              </Alert>
            </div>
          )}

          <form className="stack gap-5 mt-6" onSubmit={handleSubmit} noValidate>
            <Input
              label="Full name"
              required
              icon={User}
              placeholder="e.g. Asha Patel"
              autoComplete="name"
              value={values.name}
              onChange={setField('name')}
              error={errors.name}
            />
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
            <div>
              <Input
                label="Password"
                type="password"
                required
                icon={Lock}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={values.password}
                onChange={setField('password')}
                error={errors.password}
              />
              {values.password && (
                <div className="mt-2">
                  <div className="row between mb-1">
                    <span className="text-xs text-muted">Password strength</span>
                    <span className={`text-xs fw-700 badge badge--${STRENGTH_TONE[strength.score]}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className={`progress progress--thin progress--${STRENGTH_TONE[strength.score]}`}>
                    <div
                      className="progress__bar"
                      style={{ width: `${Math.max(8, (strength.score / 5) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <Input
              label="Confirm password"
              type="password"
              required
              icon={Lock}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={setField('confirmPassword')}
              error={errors.confirmPassword}
            />

            <Checkbox
              label="I agree to the Terms of Service and Privacy Policy"
              checked={values.terms}
              onChange={setField('terms')}
              error={errors.terms}
            />

            <Button type="submit" variant="primary" block loading={submitting} icon={UserPlus}>
              Create account
            </Button>
          </form>

          <p className="auth__switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <p className="auth__switch">
            <Link to="/">← Back to home</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
