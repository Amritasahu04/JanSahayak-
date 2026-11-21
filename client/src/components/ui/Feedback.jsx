import { AlertCircle, CheckCircle2, Info, TriangleAlert, Inbox, CircleAlert } from 'lucide-react'
import { Button } from './Button.jsx'

const ALERT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warn: TriangleAlert,
  error: AlertCircle,
}

export function Alert({ tone = 'info', title, children, className = '' }) {
  const Icon = ALERT_ICONS[tone] || Info
  return (
    <div className={`alert alert--${tone} ${className}`} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={18} aria-hidden="true" />
      <div className="grow">
        {title && <div className="alert__title">{title}</div>}
        {children && <div className="alert__text">{children}</div>}
      </div>
    </div>
  )
}

export function MockBanner({ children }) {
  return (
    <div className="banner-mock" role="note">
      <Info size={15} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

export function Spinner({ size = 'md', className = '' }) {
  return <span className={`spinner ${size === 'lg' ? 'spinner--lg' : ''} ${className}`} aria-hidden="true" />
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="loading-block" role="status">
      <Spinner />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  text,
  action,
  tone = 'default',
}) {
  return (
    <div className={`empty ${tone === 'error' ? 'empty--error' : ''}`}>
      <span className="empty__icon">
        <Icon size={30} aria-hidden="true" />
      </span>
      <h4 className="empty__title">{title}</h4>
      {text && <p className="empty__text">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', text, onRetry, retryLabel = 'Try again' }) {
  return (
    <EmptyState
      tone="error"
      icon={CircleAlert}
      title={title}
      text={text}
      action={onRetry ? <Button variant="secondary" size="sm" onClick={onRetry}>{retryLabel}</Button> : null}
    />
  )
}
