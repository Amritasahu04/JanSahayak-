import { NavLink } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { navFor } from './navConfig.js'
import { Brand } from './Brand.jsx'
import { Avatar } from '../ui/Display.jsx'

export function Sidebar({ collapsed, isOpen = false, onToggleCollapse, onNavigate }) {
  const { user } = useAuth()
  const { unreadCount } = useNotifications()
  const config = navFor(user?.role)

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${isOpen ? 'is-open' : ''}`}>
      <div className="sidebar__brand">
        <Brand inverse to="/" compact={collapsed} showTag={!collapsed} />
      </div>

      <div className="sidebar__scroll">
        {config.map((group) => (
          <div key={group.group}>
            <div className="sidebar__group-label">{group.group}</div>
            <nav className="sidebar__nav" aria-label={group.group}>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon size={19} aria-hidden="true" />
                  <span className="sidebar__link-text">{item.label}</span>
                  {item.badge && unreadCount > 0 && (
                    <span className="sidebar__badge">{unreadCount}</span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="sidebar__foot">
        <div className="sidebar-user">
          <Avatar name={user?.name} size="sm" />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="sidebar-user__name ellipsis">{user?.name}</div>
            <div className="sidebar-user__role">{user?.role}</div>
          </div>
          {!collapsed && (
            <button
              type="button"
              className="btn btn--ghost btn--icon btn--sm"
              style={{ color: '#94a3b8' }}
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>
        {collapsed && (
          <button
            type="button"
            className="btn btn--ghost btn--sm btn--block mt-2"
            style={{ color: '#94a3b8' }}
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}
      </div>
    </aside>
  )
}
