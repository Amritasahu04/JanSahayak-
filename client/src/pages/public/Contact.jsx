import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, CheckCircle2 } from 'lucide-react'
import { Input, Textarea, Select, Checkbox } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Alert, MockBanner } from '../../components/ui/Feedback.jsx'
import { validateContact, hasErrors } from '../../lib/validators.js'
import { REPORT_SUBJECTS } from '../../lib/constants.js'
import { useToast } from '../../hooks/useToast.js'

const EMPTY = { name: '', email: '', subject: '', message: '', copy: true }

const SUBJECT_OPTIONS = REPORT_SUBJECTS.map((s) => ({ value: s, label: s }))

const CONTACT_ITEMS = [
  { icon: Mail, label: 'Email', value: 'support@jansahayak.gov' },
  { icon: Phone, label: 'Helpline', value: '1800-345-6789 (toll-free)' },
  { icon: MapPin, label: 'Office', value: 'Municipal HQ, Civic Center Road' },
  { icon: Clock, label: 'Hours', value: 'Mon–Sat, 9:00 AM – 6:00 PM IST' },
]

export default function Contact() {
  const toast = useToast()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const setField = (key) => (e) =>
    setValues((prev) => ({ ...prev, [key]: e.target?.checked ?? e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = validateContact(values)
    setErrors(next)
    if (hasErrors(next)) {
      toast.error('Please fix the highlighted fields')
      return
    }
    // No contact endpoint exists on the backend yet — this is a local, demo acknowledgement.
    setSent(true)
    toast.success('Thanks! Your message has been noted.')
    setValues(EMPTY)
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section__head section__head--left" style={{ marginBottom: 'var(--sp-10)' }}>
          <span className="pill-eyebrow">
            <MessageSquare size={14} /> Contact
          </span>
          <h1 className="mt-4" style={{ fontSize: 'clamp(2rem, 3.6vw, var(--fs-4xl))' }}>
            Talk to the JanSahayak team
          </h1>
          <p>
            Questions about reporting a civic issue, a partnership, or the platform itself? Send
            us a note and we’ll get back to you.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            {sent && (
              <Alert tone="success" title="Message noted">
                Thanks for reaching out. This form is a front-end demonstration — a live support
                inbox is not connected yet.
              </Alert>
            )}

            <form className="stack gap-5" onSubmit={handleSubmit} noValidate>
              <div className="grid grid-2">
                <Input
                  label="Full name"
                  required
                  placeholder="e.g. Asha Patel"
                  value={values.name}
                  onChange={setField('name')}
                  error={errors.name}
                  autoComplete="name"
                />
                <Input
                  label="Email address"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={setField('email')}
                  error={errors.email}
                  autoComplete="email"
                />
              </div>

              <Select
                label="Subject"
                required
                placeholder="Choose a subject"
                options={SUBJECT_OPTIONS}
                value={values.subject}
                onChange={setField('subject')}
                error={errors.subject}
              />

              <Textarea
                label="Message"
                required
                rows={6}
                placeholder="Tell us how we can help…"
                value={values.message}
                onChange={setField('message')}
                error={errors.message}
                hint="Please avoid sharing sensitive personal information."
              />

              <Checkbox
                label="Send me a copy of this message"
                checked={values.copy}
                onChange={setField('copy')}
              />

              <div className="row between wrap gap-3">
                <Button type="submit" variant="primary" icon={Send}>
                  Send message
                </Button>
                <span className="text-xs text-muted row gap-2">
                  <CheckCircle2 size={14} aria-hidden="true" /> We usually reply within 2 working days.
                </span>
              </div>
            </form>

            <MockBanner>
              Demo form — submissions are acknowledged locally and are not delivered to a backend
              service.
            </MockBanner>
          </div>

          <aside className="card card--pad card--raised">
            <h3>Reach us directly</h3>
            <p className="text-sm text-muted mt-1">
              Prefer another channel? Here’s how to get in touch.
            </p>

            <div className="mt-4">
              {CONTACT_ITEMS.map((item) => (
                <div className="contact-info__item" key={item.label}>
                  <span className="contact-info__icon">
                    <item.icon size={19} aria-hidden="true" />
                  </span>
                  <div>
                    <b>{item.label}</b>
                    <span>{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="alert alert--info mt-6">
              <span>
                For urgent civic emergencies such as gas leaks or live electrical hazards, contact
                your local emergency services first.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
