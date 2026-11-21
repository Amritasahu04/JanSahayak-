import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, LogOut, UserRound, ChevronDown, LayoutDashboard, ExternalLink } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { Avatar } from '../ui/Display.jsx'
import { NotificationBell } from './NotificationBell.jsx'
import { navFor, findNavLabel } from './navConfig.js'

export function Topbar({ onOpenMenu }) {
  const { user, logout, isAdmin } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const ref = useRef(null)

  const label = findNavLabel(navFor(user?.role), location.pathname) || 'Dashboard'

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    toast.info('Signed out', 'You have been logged out of JanSahayak.')
    navigate('/login')
  }

  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar__icon-btn topbar__menu-btn"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
      >
        <Menu size={19} />
      </button>

      <div className="grow" style={{ minWidth: 0 }}>
        <div className="topbar__crumb">{isAdmin ? 'Administration' : 'Citizen Portal'}</div>
        <div className="topbar__title ellipsis">{label}</div>
      </div>

      <div className="topbar__actions">
        <NotificationBell />

        <div className="dropdown" ref={ref}>
          <button
            type="button"
            className="row gap-2"
            style={{ padding: 4, borderRadius: 'var(--radius-md)' }}
            aria-expanded={menuOpen}
            aria-label="Account menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Avatar name={user?.name} size="sm" />
            <ChevronDown size={15} className="text-muted" />
          </button>

          {menuOpen && (
            <div className="dropdown__menu">
              <div className="row gap-3" style={{ padding: '10px 12px' }}>
                <Avatar name={user?.name} size="sm" />
                <div style={{ minWidth: 0 }}>
                  <div className="text-sm fw-700 text-strong ellipsis">{user?.name}</div>
                  <div className="text-xs text-muted ellipsis">{user?.email}</div>
                </div>
              </div>
              <div className="dropdown__divider" />
              {isAdmin ? (
                <Link to="/admin" className="dropdown__item">
                  <LayoutDashboard size={16} /> Admin dashboard
                </Link>
              ) : (
                <Link to="/citizen/profile" className="dropdown__item">
                  <UserRound size={16} /> My profile
                </Link>
              )}
              <Link to="/" className="dropdown__item">
                <ExternalLink size={16} /> Public site
              </Link>
              <div className="dropdown__divider" />
              <button type="button" className="dropdown__item" onClick={handleLogout}>
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
