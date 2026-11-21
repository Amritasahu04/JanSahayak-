import { Check, X } from 'lucide-react'
import { STATUS_FLOW_ORDER, getStatus } from '../../lib/constants.js'

/**
 * Horizontal progress indicator for a complaint's lifecycle.
 * Terminal states render their own dedicated treatment.
 */
export function StatusStepper({ status }) {
  if (status === 'rejected') {
    return (
      <div className="stepper stepper--rejected">
        <div className="stepper__item is-done">
          <span className="stepper__dot">
            <Check size={16} />
          </span>
          <span className="stepper__label">Submitted</span>
        </div>
        <div className="stepper__item is-current">
          <span className="stepper__dot">
            <X size={16} />
          </span>
          <span className="stepper__label">Rejected</span>
        </div>
      </div>
    )
  }

  const currentIndex = STATUS_FLOW_ORDER.indexOf(status)

  return (
    <div className="stepper">
      {STATUS_FLOW_ORDER.map((step, i) => {
        const meta = getStatus(step)
        const Icon = i < currentIndex ? Check : meta.icon
        const cls = i < currentIndex ? 'is-done' : i === currentIndex ? 'is-current' : ''
        return (
          <div className={`stepper__item ${cls}`} key={step}>
            <span className="stepper__dot">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span className="stepper__label">{meta.label}</span>
          </div>
        )
      })}
    </div>
  )
}

export default StatusStepper
