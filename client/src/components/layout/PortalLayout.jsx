import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { Sidebar } from './Sidebar.jsx'
import { Topbar } from './Topbar.jsx'

export function PortalLayout() {
  const isDesktop = useMediaQuery('(min-width: 1025px)')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className={`portal ${collapsed && isDesktop ? 'portal--collapsed' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Sidebar
        collapsed={collapsed && isDesktop}
        isOpen={mobileOpen && !isDesktop}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        onNavigate={() => setMobileOpen(false)}
      />

      {mobileOpen && !isDesktop && (
        <div className="scrim" onClick={() => setMobileOpen(false)} role="presentation" />
      )}

      <div className="portal__main">
        <Topbar onOpenMenu={() => setMobileOpen(true)} />
        <main id="main" className="portal__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
