import { useMemo, useState } from 'react'
import { Users as UsersIcon, ShieldCheck, UserRound, Search } from 'lucide-react'
import { MOCK_USERS } from '../../mocks/mockData.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { formatDate, initials } from '../../lib/formatters.js'
import { ROLES } from '../../lib/constants.js'
import { Card, CardBody } from '../../components/ui/Card.jsx'
import { PageHeader, StatCard, Tabs } from '../../components/ui/Display.jsx'
import { SearchBar } from '../../components/ui/Form.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { EmptyState, MockBanner } from '../../components/ui/Feedback.jsx'

const ROLE_TABS = [
  { value: 'all', label: 'All users' },
  { value: 'citizen', label: 'Citizens' },
  { value: 'admin', label: 'Admins' },
]

export default function Users() {
  const [role, setRole] = useState('all')
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 250)

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase()
    return MOCK_USERS.filter((u) => {
      if (role !== 'all' && u.role !== role) return false
      if (!q) return true
      return `${u.name} ${u.email}`.toLowerCase().includes(q)
    })
  }, [role, debounced])

  const admins = MOCK_USERS.filter((u) => u.role === ROLES.ADMIN).length
  const active = MOCK_USERS.filter((u) => u.isActive).length

  return (
    <div className="stack gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        subtitle="Directory of citizens and administrators on the platform."
      />

      <MockBanner>
        Sample directory — the backend does not expose a user-listing endpoint yet, so this data is
        illustrative and not live.
      </MockBanner>

      <div className="grid grid-4">
        <StatCard label="Total users" value={MOCK_USERS.length} icon={UsersIcon} tone="blue" />
        <StatCard label="Citizens" value={MOCK_USERS.length - admins} icon={UserRound} tone="teal" />
        <StatCard label="Administrators" value={admins} icon={ShieldCheck} tone="amber" />
        <StatCard label="Active accounts" value={active} icon={UsersIcon} tone="blue" />
      </div>

      <div className="row between wrap gap-4">
        <Tabs
          tabs={ROLE_TABS.map((t) => ({
            ...t,
            count:
              t.value === 'all'
                ? MOCK_USERS.length
                : MOCK_USERS.filter((u) => u.role === t.value).length,
          }))}
          value={role}
          onChange={setRole}
        />
        <div style={{ minWidth: 260 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email…" />
        </div>
      </div>

      <Card>
        <CardBody tight>
          {filtered.length === 0 ? (
            <div style={{ padding: 'var(--sp-6)' }}>
              <EmptyState
                icon={Search}
                title="No users found"
                text="Try a different name or role filter."
              />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="row gap-3">
                          <span className="avatar">{initials(u.name)}</span>
                          <div style={{ minWidth: 0 }}>
                            <div className="table__primary">{u.name}</div>
                            <span className="text-xs text-muted">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge tone={u.role === ROLES.ADMIN ? 'blue' : 'teal'} dot>
                          {u.role}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={u.isActive ? 'teal' : 'slate'}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="text-sm tabular">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
