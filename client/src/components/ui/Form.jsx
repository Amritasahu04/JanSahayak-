import { useId } from 'react'
import { Search, AlertCircle } from 'lucide-react'

function FieldShell({ id, label, required, hint, error, children }) {
  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required && <span className="req" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="field__error" role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </span>
      ) : (
        hint && <span className="field__hint">{hint}</span>
      )}
    </div>
  )
}

export function Input({
  label,
  required,
  hint,
  error,
  icon: Icon,
  wrapClassName = '',
  className = '',
  id: idProp,
  ...rest
}) {
  const autoId = useId()
  const id = idProp || autoId
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      {Icon ? (
        <div className={`input-wrap ${wrapClassName}`}>
          <span className="input-wrap__icon">
            <Icon size={17} aria-hidden="true" />
          </span>
          <input
            id={id}
            className={`input ${error ? 'input--invalid' : ''} ${className}`}
            aria-invalid={Boolean(error)}
            {...rest}
          />
        </div>
      ) : (
        <input
          id={id}
          className={`input ${error ? 'input--invalid' : ''} ${className}`}
          aria-invalid={Boolean(error)}
          {...rest}
        />
      )}
    </FieldShell>
  )
}

export function Textarea({
  label,
  required,
  hint,
  error,
  className = '',
  id: idProp,
  rows = 5,
  ...rest
}) {
  const autoId = useId()
  const id = idProp || autoId
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        className={`textarea ${error ? 'textarea--invalid' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
    </FieldShell>
  )
}

export function Select({
  label,
  required,
  hint,
  error,
  options = [],
  placeholder,
  className = '',
  id: idProp,
  children,
  ...rest
}) {
  const autoId = useId()
  const id = idProp || autoId
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        className={`select ${error ? 'select--invalid' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
    </FieldShell>
  )
}

export function Checkbox({ label, error, id: idProp, className = '', ...rest }) {
  const autoId = useId()
  const id = idProp || autoId
  return (
    <div className="stack gap-1">
      <label className={`checkbox ${className}`} htmlFor={id}>
        <input id={id} type="checkbox" {...rest} />
        <span>{label}</span>
      </label>
      {error && (
        <span className="field__error" role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  )
}

export function Switch({ checked, onChange, label, id: idProp }) {
  const autoId = useId()
  const id = idProp || autoId
  return (
    <div className="row gap-3">
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="switch"
        onClick={() => onChange(!checked)}
      />
      {label && (
        <label htmlFor={id} className="text-sm fw-600 text-strong" style={{ cursor: 'pointer' }}>
          {label}
        </label>
      )}
    </div>
  )
}

export function SearchBar({ value, onChange, placeholder = 'Search…', className = '', onClear }) {
  return (
    <div className={`searchbar ${className}`}>
      <span className="searchbar__icon">
        <Search size={17} aria-hidden="true" />
      </span>
      <input
        type="search"
        className="input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
      />
      {onClear && value && (
        <button
          type="button"
          className="input-wrap__action"
          style={{ right: 6, position: 'absolute' }}
          onClick={() => onClear()}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  )
}
