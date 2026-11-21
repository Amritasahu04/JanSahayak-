import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, LayoutDashboard, LogIn } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { Button } from '../ui/Button.jsx'
import { Brand } from './Brand.jsx'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/explore-map', label: 'Explore Map' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar({ transparent = false }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { isAuthenticated, homePath } = useAuth()
  const { unreadCount } = useNotifications()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const navClass = ['pnav', transparent ? 'pnav--transparent' : ''].filter(Boolean).join(' ')

  return (
    <header className={navClass}>
      <div className="container pnav__inner">
        <Brand inverse={transparent} to="/" />

        <nav className="pnav__links" aria-label="Primary">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `pnav__link ${isActive ? 'is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="pnav__actions">
          {isAuthenticated ? (
            <Button to={homePath} variant={transparent ? 'inverse' : 'primary'} size="sm" icon={LayoutDashboard}>
              Dashboard
              {unreadCount > 0 ? ` · ${unreadCount}` : ''}
            </Button>
          ) : (
            <>
              <Button to="/login" variant={transparent ? 'inverse' : 'ghost'} size="sm" icon={LogIn}>
                Log in
              </Button>
              <Button to="/register" variant="primary" size="sm" className="pnav__cta">
                Get started
              </Button>
            </>
          )}
          <button
            type="button"
            className="pnav__toggle"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`pnav__mobile ${open ? 'is-open' : ''}`}>
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `pnav__link ${isActive ? 'is-active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
        {!isAuthenticated && (
          <Link to="/register" className="pnav__link">
            Create an account
          </Link>
        )}
      </div>
    </header>
  )
}
