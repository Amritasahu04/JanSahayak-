import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './Navbar.jsx'
import { Footer } from './Footer.jsx'

export function PublicLayout() {
  const { pathname } = useLocation()
  const transparentNav = pathname === '/'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar transparent={transparentNav} />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
