import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Clock, RefreshCw, Building2, Sparkles, CheckCheck } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications.js'
import { timeAgo } from '../../lib/formatters.js'
import { EmptyState } from '../ui/Feedback.jsx'

const TYPE_ICON = {
  submitted: Clock,
  status: RefreshCw,
  assignment: Building2,
  system: Sparkles,
}

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const recent = notifications.slice(0, 6)

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="topbar__icon-btn"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={19} />
        {unreadCount > 0 && <span className="topbar__dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="dropdown__menu" style={{ width: 360, padding: 0 }}>
          <div className="row between" style={{ padding: '14px 16px 10px' }}>
            <strong style={{ fontFamily: 'var(--font-display)' }}>Notifications</strong>
            {unreadCount > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={markAllRead}>
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          <div className="divider" />
          <div className="scroll-area" style={{ maxHeight: 360 }}>
            {recent.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="You're all caught up"
                text="Complaint updates will appear here."
              />
            ) : (
              recent.map((n) => {
                const Icon = TYPE_ICON[n.type] || Bell
                return (
                  <button
                    key={n.id}
                    type="button"
                    className="dropdown__item"
                    style={{ alignItems: 'flex-start', background: n.read ? undefined : 'var(--blue-50)' }}
                    onClick={() => markRead(n.id)}
                  >
                    <span className="icon-tile icon-tile--sm">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <span className="grow">
                      <span className="row gap-2">
                        <strong style={{ fontSize: 'var(--fs-sm)' }}>{n.title}</strong>
                        {!n.read && <span className="badge__dot" style={{ background: 'var(--blue-600)' }} />}
                      </span>
                      <span className="text-xs text-muted clamp-2" style={{ display: 'block' }}>
                        {n.body}
                      </span>
                      <span className="text-xs text-muted">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                )
              })
            )}
          </div>
          <div className="divider" />
          <Link
            to="/notifications"
            className="dropdown__item center"
            style={{ justifyContent: 'center', fontWeight: 700 }}
            onClick={() => setOpen(false)}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
