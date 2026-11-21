import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound,
  Mail,
  ShieldCheck,
  Calendar,
  LogOut,
  Bell,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { ROLES } from '../../lib/constants.js'
import { formatDate } from '../../lib/formatters.js'
import { Card, CardHead, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, KV, Avatar } from '../../components/ui/Display.jsx'
import { Switch } from '../../components/ui/Form.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Alert, MockBanner } from '../../components/ui/Feedback.jsx'

export default function Profile() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [prefs, setPrefs] = useState({ emailUpdates: true, weeklyDigest: false })

  const handleLogout = () => {
    logout()
    toast.info('Signed out')
    navigate('/login')
  }

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        subtitle="Your account details and notification preferences."
      />

      <Card pad className="card--raised">
        <div className="profile-head">
          <Avatar name={user?.name} size="lg" />
          <div className="grow">
            <h2 className="row gap-3 wrap">
              {user?.name}
              <Badge tone={user?.role === ROLES.ADMIN ? 'blue' : 'teal'} dot>
                {user?.role}
              </Badge>
            </h2>
            <p className="text-sm text-muted mt-1">{user?.email}</p>
          </div>
          <Button variant="secondary" size="sm" icon={LogOut} onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </Card>

      <div className="split--side">
        <div className="stack gap-6">
          <Card>
            <CardHead title="Account details" icon={UserRound} />
            <CardBody>
              <div className="grid grid-2">
                <KV
                  label="Full name"
                  value={
                    <span className="row gap-2">
                      <UserRound size={14} className="text-muted" /> {user?.name}
                    </span>
                  }
                />
                <KV
                  label="Email"
                  value={
                    <span className="row gap-2">
                      <Mail size={14} className="text-muted" /> {user?.email}
                    </span>
                  }
                />
                <KV
                  label="Role"
                  value={
                    <span className="row gap-2">
                      <ShieldCheck size={14} className="text-muted" /> {user?.role}
                    </span>
                  }
                />
                <KV
                  label="Account status"
                  value={
                    user?.isActive ? (
                      <span className="row gap-2 text-strong">
                        <CheckCircle2 size={14} color="var(--teal-600)" /> Active
                      </span>
                    ) : (
                      <span className="row gap-2 text-strong">
                        <XCircle size={14} color="var(--st-rejected)" /> Inactive
                      </span>
                    )
                  }
                />
                <KV
                  label="Member since"
                  value={
                    <span className="row gap-2">
                      <Calendar size={14} className="text-muted" /> {formatDate(user?.createdAt)}
                    </span>
                  }
                />
                <KV label="User ID" value={<span className="mono">{String(user?.id || '').slice(-10)}</span>} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHead title="Notification preferences" icon={Bell} subtitle="Stored locally in this browser" />
            <CardBody className="stack gap-5">
              <div className="row between gap-4">
                <div>
                  <div className="text-sm fw-700 text-strong">Complaint status updates</div>
                  <p className="text-xs text-muted mt-1">
                    Get notified when a complaint you filed changes status.
                  </p>
                </div>
                <Switch
                  checked={prefs.emailUpdates}
                  onChange={(v) => setPrefs((p) => ({ ...p, emailUpdates: v }))}
                  label="Complaint status updates"
                />
              </div>
              <div className="row between gap-4">
                <div>
                  <div className="text-sm fw-700 text-strong">Weekly civic digest</div>
                  <p className="text-xs text-muted mt-1">
                    A summary of activity in your area each week.
                  </p>
                </div>
                <Switch
                  checked={prefs.weeklyDigest}
                  onChange={(v) => setPrefs((p) => ({ ...p, weeklyDigest: v }))}
                  label="Weekly civic digest"
                />
              </div>
              <MockBanner>
                Preferences are saved in this browser only — there is no backend profile endpoint
                yet.
              </MockBanner>
            </CardBody>
          </Card>
        </div>

        <div className="stack gap-6">
          <Card pad>
            <span className="eyebrow row gap-2">
              <Lock size={14} aria-hidden="true" /> Security
            </span>
            <p className="text-sm text-muted mt-2">
              Password management is not available from the portal yet. Contact an administrator if
              you need to reset your credentials.
            </p>
            <Button variant="secondary" size="sm" block className="mt-4" disabled>
              Change password
            </Button>
          </Card>

          <Alert tone="info" title="Need to update your details?">
            Name and email changes are handled by the civic team. Reach out via the contact page for
            account updates.
          </Alert>
        </div>
      </div>
    </div>
  )
}
