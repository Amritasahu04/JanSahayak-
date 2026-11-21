import { useState } from 'react'
import { Building2, Plus, Pencil, Check, X, Layers } from 'lucide-react'
import { useDepartments } from '../../hooks/useDepartments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { CATEGORIES } from '../../lib/constants.js'
import { validateDepartment, hasErrors } from '../../lib/validators.js'
import { formatDate } from '../../lib/formatters.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader } from '../../components/ui/Display.jsx'
import { Input, Textarea, Switch } from '../../components/ui/Form.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'
import { ErrorState, EmptyState, Alert } from '../../components/ui/Feedback.jsx'
import { Modal } from '../../components/ui/Overlay.jsx'

const EMPTY = { name: '', description: '', supportedCategories: [], isActive: true }

export default function Departments() {
  const { departments, loading, error, reload, createDepartment, updateDepartment } = useDepartments()
  const { normalizeError } = useAuth()
  const toast = useToast()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setValues(EMPTY)
    setErrors({})
    setOpen(true)
  }

  const openEdit = (dept) => {
    setEditing(dept)
    setValues({
      name: dept.name,
      description: dept.description || '',
      supportedCategories: dept.supportedCategories || [],
      isActive: dept.isActive,
    })
    setErrors({})
    setOpen(true)
  }

  const toggleCategory = (value) =>
    setValues((prev) => ({
      ...prev,
      supportedCategories: prev.supportedCategories.includes(value)
        ? prev.supportedCategories.filter((c) => c !== value)
        : [...prev.supportedCategories, value],
    }))

  const handleSave = async (e) => {
    e.preventDefault()
    const next = validateDepartment(values)
    setErrors(next)
    if (hasErrors(next)) return

    setSaving(true)
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        supportedCategories: values.supportedCategories,
        isActive: values.isActive,
      }
      if (editing) {
        await updateDepartment(editing.id, payload)
        toast.success('Department updated')
      } else {
        await createDepartment(payload)
        toast.success('Department created')
      }
      setOpen(false)
    } catch (err) {
      toast.error('Could not save department', normalizeError(err).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Departments"
        subtitle="Configure the teams that receive and resolve complaints."
        actions={
          <Button variant="primary" icon={Plus} onClick={openCreate}>
            New department
          </Button>
        }
      />

      {error ? (
        <Card pad>
          <ErrorState title="Could not load departments" text={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <Card pad>
          <SkeletonRows rows={5} />
        </Card>
      ) : departments.length === 0 ? (
        <Card pad>
          <EmptyState
            icon={Building2}
            title="No departments yet"
            text="Create a department so complaints can be routed to the right team."
            action={
              <Button variant="primary" size="sm" icon={Plus} onClick={openCreate}>
                Create department
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-2">
          {departments.map((dept) => (
            <Card key={dept.id} className="card--hover">
              <CardBody className="stack gap-4">
                <div className="row between gap-3">
                  <div className="row gap-3" style={{ minWidth: 0 }}>
                    <span className="icon-tile icon-tile--blue">
                      <Building2 size={20} aria-hidden="true" />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <h3 className="text-strong" style={{ fontSize: 'var(--fs-md)' }}>
                        {dept.name}
                      </h3>
                      <span className="text-xs text-muted">
                        Active since {formatDate(dept.createdAt)}
                      </span>
                    </div>
                  </div>
                  <Badge tone={dept.isActive ? 'teal' : 'slate'} dot>
                    {dept.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <p className="text-sm text-muted">
                  {dept.description || 'No description provided.'}
                </p>

                <div>
                  <span className="eyebrow row gap-2">
                    <Layers size={13} aria-hidden="true" /> Supported categories
                  </span>
                  <div className="row gap-2 wrap mt-2">
                    {(dept.supportedCategories || []).length === 0 ? (
                      <span className="text-xs text-muted">All categories accepted</span>
                    ) : (
                      dept.supportedCategories.map((c) => {
                        const meta = CATEGORIES.find((x) => x.value === c)
                        return (
                          <Badge key={c} tone="blue">
                            {meta?.short || c}
                          </Badge>
                        )
                      })
                    )}
                  </div>
                </div>

                <div className="row gap-2">
                  <Button variant="secondary" size="sm" icon={Pencil} onClick={() => openEdit(dept)}>
                    Edit
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit department' : 'New department'}
        subtitle="Departments receive complaints matching their supported categories."
        footer={
          <div className="row between gap-3" style={{ width: '100%' }}>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" icon={Check} loading={saving} onClick={handleSave}>
              {editing ? 'Save changes' : 'Create department'}
            </Button>
          </div>
        }
      >
        <form className="stack gap-5" onSubmit={handleSave}>
          <Input
            label="Department name"
            required
            placeholder="e.g. Roads & Infrastructure"
            value={values.name}
            onChange={(e) => setValues((p) => ({ ...p, name: e.target.value }))}
            error={errors.name}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="What this department is responsible for…"
            value={values.description}
            onChange={(e) => setValues((p) => ({ ...p, description: e.target.value }))}
            error={errors.description}
          />

          <div className="field">
            <span className="field__label">
              Supported categories<span className="req" aria-hidden="true">*</span>
            </span>
            <div className="cat-picker">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon
                const selected = values.supportedCategories.includes(cat.value)
                return (
                  <button
                    key={cat.value}
                    type="button"
                    className={`cat-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleCategory(cat.value)}
                    aria-pressed={selected}
                  >
                    <span className={`icon-tile icon-tile--sm icon-tile--${cat.tone === 'slate' ? 'blue' : cat.tone}`}>
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span>
                      <b>{cat.short}</b>
                      <span>{cat.label}</span>
                    </span>
                    {selected && <Check size={15} style={{ marginLeft: 'auto' }} color="var(--blue-600)" />}
                  </button>
                )
              })}
            </div>
            {errors.supportedCategories && (
              <span className="field__error" role="alert">
                <X size={13} aria-hidden="true" />
                {errors.supportedCategories}
              </span>
            )}
          </div>

          <div className="row between gap-3">
            <div>
              <div className="text-sm fw-700 text-strong">Active</div>
              <p className="text-xs text-muted mt-1">
                Inactive departments cannot receive new assignments.
              </p>
            </div>
            <Switch
              checked={values.isActive}
              onChange={(v) => setValues((p) => ({ ...p, isActive: v }))}
              label="Active"
            />
          </div>

          {editing && !editing.isActive && (
            <Alert tone="warn">
              This department is currently inactive. Re-activate it to allow new assignments.
            </Alert>
          )}
        </form>
      </Modal>
    </div>
  )
}
