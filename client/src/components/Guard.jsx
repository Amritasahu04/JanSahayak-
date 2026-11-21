import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { LoadingBlock } from './ui/Feedback.jsx'

function FullPageLoader() {
  return (
    <div className="app-shell" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <LoadingBlock label="Checking your session…" />
    </div>
  )
}

/**
 * Guards a route for authenticated users, optionally restricted to a single role.
 * Unauthenticated visitors are sent to /login with the intended destination preserved.
 */
export function ProtectedRoute({ role, children }) {
  const { isAuthenticated, isLoading, user, homePath } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageLoader />

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (role && user?.role !== role) {
    return <Navigate to={homePath} replace />
  }

  return children
}

/** Keeps signed-in users away from /login and /register. */
export function GuestRoute({ children }) {
  const { isAuthenticated, isLoading, homePath } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageLoader />

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || homePath
    return <Navigate to={redirectTo} replace />
  }

  return children
}
