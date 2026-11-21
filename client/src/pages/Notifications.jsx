import { useMemo, useState } from 'react'
import {
  Bell,
  BellRing,
  ClipboardList,
  Activity,
  Building2,
  Check,
  MailOpen,
  CheckCheck,
  Inbox,
} from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications.js'
import { useAuth } from '../hooks/useAuth.js'
import { timeAgo, formatDateTime } from '../lib/formatters.js'
import { Button } from '../components/ui/Button.jsx'
import { Card, CardBody } from '../components/ui/Card.jsx'
import { PageHeader, Tabs, IconTile } from '../components/ui/Display.jsx'
import { SkeletonRows } from '../components/ui/Skeleton.jsx'
import { EmptyState } from '../components/ui/Feedback.jsx'

const TYPE_META = {
  system: { icon: Bell, tone: 'blue' },
  submitted: { icon: ClipboardList, tone: 'blue' },
  status: { icon: Activity, tone: 'amber' },
  assignment: { icon: Building2, tone: 'teal' },
}

export default function Notifications() {
  const { notifications, unreadCount, loading, markRead, markUnread, markAllRead } =
    useNotifications()
  const { isAdmin } = useAuth()
  const [tab, setTab] = useState('all')

  const unread = useMemo(() => notifications.filter((n) => !n.read), [notifications])
  const visible = tab === 'unread' ? unread : notifications

  const linkFor = (n) =>
    isAdmin ? `/admin/complaints/${n.complaintId}` : `/citizen/complaints/${n.complaintId}`

  const tabs = [
    { value: 'all', label: 'All', count: notifications.length },
    { value: 'unread', label: 'Unread', count: unreadCount },
  ]

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Activity"
        title="Notifications"
        subtitle="Complaint updates, assignments and resolution alerts."
        actions={
          <Button
            variant="secondary"
            icon={CheckCheck}
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </Button>
        }
      />

      <div className="row between wrap gap-4">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        {unreadCount > 0 && (
          <span className="row gap-2 text-sm fw-600 text-muted">
            <BellRing size={16} aria-hidden="true" />
            {unreadCount} unread
          </span>
        )}
      </div>

      <Card>
        <CardBody>
          {loading ? (
            <SkeletonRows rows={6} />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={tab === 'unread' ? CheckCheck : Inbox}
              title={tab === 'unread' ? 'You are all caught up' : 'No notifications yet'}
              text={
                tab === 'unread'
                  ? 'New updates about your complaints will appear here.'
                  : 'Complaint activity and platform updates will show up here.'
              }
            />
          ) : (
            <div className="notif-list">
              {visible.map((n) => {
                const meta = TYPE_META[n.type] || TYPE_META.system
                return (
                  <div
                    className={`notif-item ${n.read ? '' : 'notif-item--unread'}`}
                    key={n.id}
                  >
                    <IconTile icon={meta.icon} tone={meta.tone} />
                    <div className="grow notif-item__body" style={{ minWidth: 0 }}>
                      <b>{n.title}</b>
                      <p>{n.body}</p>
                      <span className="text-xs text-muted" title={formatDateTime(n.createdAt)}>
                        {timeAgo(n.createdAt)}
                      </span>
                    </div>
                    <div className="row gap-2" style={{ flexShrink: 0 }}>
                      {n.complaintId && (
                        <Button
                          to={linkFor(n)}
                          size="sm"
                          variant="ghost"
                          onClick={() => markRead(n.id)}
                        >
                          View
                        </Button>
                      )}
                      {n.read ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={MailOpen}
                          aria-label="Mark as unread"
                          onClick={() => markUnread(n.id)}
                        />
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={Check}
                          aria-label="Mark as read"
                          onClick={() => markRead(n.id)}
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
