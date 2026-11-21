import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Send,
  Sparkles,
  Wand2,
  ImagePlus,
  X,
  AlertTriangle,
  Gauge,
  Info,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { submitComplaint } from '../../api/complaintApi.js'
import { CATEGORIES, getPriority } from '../../lib/constants.js'
import { validateComplaint, hasErrors } from '../../lib/validators.js'
import { suggestCategory, severityScore } from '../../lib/intelligence.js'
import { Input, Textarea } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, ProgressBar } from '../../components/ui/Display.jsx'
import { Alert, MockBanner } from '../../components/ui/Feedback.jsx'
import { MapPicker } from '../../components/map/MapPicker.jsx'

const EMPTY = {
  title: '',
  category: '',
  description: '',
  area: '',
  city: '',
  latitude: '',
  longitude: '',
}

const MAX_IMAGES = 4

const LEVEL_TONE = { critical: 'red', high: 'amber', medium: 'blue', low: 'teal' }

export default function NewComplaint() {
  const { user, normalizeError } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [images, setImages] = useState([])
  const [suggestion, setSuggestion] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const setField = (key) => (e) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }))

  const setCategory = (value) => setValues((prev) => ({ ...prev, category: value }))

  const setLocation = ({ latitude, longitude }) =>
    setValues((prev) => ({ ...prev, latitude, longitude }))

  /* Live severity preview — computed from the current draft, not the backend. */
  const severity = useMemo(
    () =>
      severityScore({
        category: values.category || 'other',
        title: values.title,
        description: values.description,
        createdAt: new Date().toISOString(),
      }),
    [values.category, values.title, values.description],
  )

  const runSuggestion = () => {
    const result = suggestCategory(`${values.title} ${values.description}`)
    setSuggestion(result)
    if (result.category !== 'other' && result.confidence >= 0.45) {
      setCategory(result.category)
      toast.info('Category suggested', `Set to “${CATEGORIES.find((c) => c.value === result.category)?.short}”.`)
    } else {
      toast.info('No strong match', 'Pick the closest category manually.')
    }
  }

  const onFiles = (files) => {
    const list = Array.from(files || []).slice(0, MAX_IMAGES - images.length)
    list.forEach((file) => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = () =>
        setImages((prev) => [
          ...prev,
          { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name, src: reader.result },
        ])
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (id) => setImages((prev) => prev.filter((i) => i.id !== id))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = validateComplaint(values)
    setErrors(next)
    if (hasErrors(next)) {
      toast.error('Please complete the highlighted fields')
      return
    }

    setSubmitting(true)
    try {
      const complaint = await submitComplaint({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        location: {
          area: values.area.trim(),
          city: values.city.trim(),
          latitude: Number(values.latitude),
          longitude: Number(values.longitude),
        },
      })
      toast.success('Complaint submitted', 'You can track its progress in My Complaints.')
      navigate(`/citizen/complaints/${complaint.id}`, { replace: true })
    } catch (err) {
      const normalized = normalizeError(err)
      if (normalized.fieldErrors && Object.keys(normalized.fieldErrors).length) {
        setErrors(normalized.fieldErrors)
      }
      toast.error('Submission failed', normalized.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="New Complaint"
        title="Report a civic issue"
        subtitle="Describe the problem, pick a location and add photos. We'll route it to the right department."
      />

      <form onSubmit={handleSubmit} noValidate>
        <div className="split--side">
          <div className="stack gap-6">
            <Card>
              <CardHead title="Issue details" icon={Sparkles} subtitle="What is happening, and where?" />
              <CardBody className="stack gap-5">
                <Input
                  label="Complaint title"
                  required
                  placeholder="e.g. Deep pothole near Patia square"
                  value={values.title}
                  onChange={setField('title')}
                  error={errors.title}
                  hint="A short, specific summary helps the civic team act faster."
                  maxLength={120}
                />

                <Textarea
                  label="Description"
                  required
                  rows={5}
                  placeholder="Describe the issue, how long it has existed and any safety risk…"
                  value={values.description}
                  onChange={setField('description')}
                  error={errors.description}
                  maxLength={2000}
                />

                <div className="row between wrap gap-2">
                  <span className="text-xs text-muted fw-600">
                    {values.description.length}/2000 characters
                  </span>
                  <Button type="button" variant="secondary" size="sm" icon={Wand2} onClick={runSuggestion}>
                    Suggest category
                  </Button>
                </div>

                {suggestion && (
                  <div className="alert alert--info">
                    <Info size={18} aria-hidden="true" />
                    <div className="grow">
                      <div className="alert__title">
                        Suggested: {CATEGORIES.find((c) => c.value === suggestion.category)?.label}
                      </div>
                      <div className="alert__text">
                        Confidence {Math.round(suggestion.confidence * 100)}%
                        {suggestion.keywords.length ? ` · matched: ${suggestion.keywords.join(', ')}` : ''}
                      </div>
                    </div>
                  </div>
                )}

                <div className="field">
                  <span className="field__label">
                    Category<span className="req" aria-hidden="true">*</span>
                  </span>
                  <div className="cat-picker">
                    {CATEGORIES.map((cat) => {
                      const Icon = cat.icon
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          className={`cat-option ${values.category === cat.value ? 'is-selected' : ''}`}
                          onClick={() => setCategory(cat.value)}
                          aria-pressed={values.category === cat.value}
                        >
                          <span className={`icon-tile icon-tile--sm icon-tile--${cat.tone === 'slate' ? 'blue' : cat.tone}`}>
                            <Icon size={16} aria-hidden="true" />
                          </span>
                          <span>
                            <b>{cat.short}</b>
                            <span>{cat.label}</span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {errors.category && (
                    <span className="field__error" role="alert">
                      <AlertTriangle size={13} aria-hidden="true" />
                      {errors.category}
                    </span>
                  )}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHead title="Location" icon={Gauge} subtitle="Pin the exact spot on the map" />
              <CardBody className="stack gap-5">
                <div className="grid grid-2">
                  <Input
                    label="Area / locality"
                    required
                    placeholder="e.g. Patia"
                    value={values.area}
                    onChange={setField('area')}
                    error={errors.area}
                  />
                  <Input
                    label="City"
                    required
                    placeholder="e.g. Bhubaneswar"
                    value={values.city}
                    onChange={setField('city')}
                    error={errors.city}
                  />
                </div>

                <MapPicker
                  latitude={values.latitude === '' ? null : Number(values.latitude)}
                  longitude={values.longitude === '' ? null : Number(values.longitude)}
                  onChange={setLocation}
                  areaHint={values.area}
                />
                {(errors.latitude || errors.longitude) && (
                  <span className="field__error" role="alert">
                    <AlertTriangle size={13} aria-hidden="true" />
                    {errors.latitude || errors.longitude}
                  </span>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHead title="Photos" icon={ImagePlus} subtitle="Optional — helps verify the issue" />
              <CardBody className="stack gap-4">
                <div className="upload-grid">
                  {images.map((img) => (
                    <div className="upload-tile" key={img.id}>
                      <img src={img.src} alt={img.name} />
                      <button
                        type="button"
                        className="upload-tile__remove"
                        onClick={() => removeImage(img.id)}
                        aria-label={`Remove ${img.name}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {images.length < MAX_IMAGES && (
                    <button
                      type="button"
                      className="upload-drop"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus size={22} aria-hidden="true" />
                      Add photo
                      <span>{images.length}/{MAX_IMAGES}</span>
                    </button>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => {
                    onFiles(e.target.files)
                    e.target.value = ''
                  }}
                />
                <MockBanner>
                  Photos are previewed in your browser only. Image storage is not yet handled by the
                  backend, so attachments are not uploaded.
                </MockBanner>
              </CardBody>
            </Card>
          </div>

          <div className="stack gap-6">
            <Card pad className="card--raised">
              <span className="eyebrow row gap-2">
                <Gauge size={14} aria-hidden="true" /> Severity preview
              </span>
              <div className="row between gap-3 mt-4">
                <span className="stat__value" style={{ fontSize: 'var(--fs-2xl)' }}>
                  {values.title || values.description ? severity.score : '—'}
                </span>
                <span className={`badge badge--${LEVEL_TONE[severity.level]}`}>
                  {values.title || values.description ? severity.level : 'awaiting input'}
                </span>
              </div>
              <div className="mt-4">
                <ProgressBar value={severity.score} tone={LEVEL_TONE[severity.level]} showValue />
              </div>
              <p className="text-xs text-muted mt-4">
                A local heuristic estimate based on category and wording. The civic team sets the
                final priority.
              </p>
            </Card>

            <Card pad>
              <span className="eyebrow">Submit as</span>
              <p className="text-sm text-strong fw-600 mt-2">{user?.name}</p>
              <p className="text-xs text-muted">{user?.email}</p>
              <div className="divider my-4" style={{ margin: 'var(--sp-4) 0' }} />

              <span className="eyebrow">Priority will be</span>
              <div className="mt-2">
                <span className={`badge badge--${getPriority('normal').tone}`}>
                  {getPriority('normal').label} (default)
                </span>
              </div>

              <Button type="submit" variant="primary" block icon={Send} loading={submitting} className="mt-6">
                Submit complaint
              </Button>
            </Card>

            <Alert tone="info" title="Before you submit">
              Please provide accurate details. False or duplicate reports may be rejected during
              verification.
            </Alert>
          </div>
        </div>
      </form>
    </div>
  )
}
