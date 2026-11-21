import { createContext, useCallback, useMemo, useRef, useState } from 'react'
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react'

export const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warn: AlertTriangle,
  info: Info,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    if (timers.current[id]) {
      clearTimeout(timers.current[id])
      delete timers.current[id]
    }
  }, [])

  const push = useCallback(
    ({ type = 'info', title, text, duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev, { id, type, title, text }])
      if (duration > 0) {
        timers.current[id] = setTimeout(() => remove(id), duration)
      }
      return id
    },
    [remove],
  )

  const value = useMemo(
    () => ({
      push,
      remove,
      success: (title, text) => push({ type: 'success', title, text }),
      error: (title, text) => push({ type: 'error', title, text }),
      warn: (title, text) => push({ type: 'warn', title, text }),
      info: (title, text) => push({ type: 'info', title, text }),
    }),
    [push, remove],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || Info
          return (
            <div key={toast.id} className={`toast toast--${toast.type}`}>
              <Icon size={20} aria-hidden="true" />
              <div className="grow">
                {toast.title && <div className="toast__title">{toast.title}</div>}
                {toast.text && <div className="toast__text">{toast.text}</div>}
              </div>
              <button
                type="button"
                className="toast__close"
                onClick={() => remove(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
