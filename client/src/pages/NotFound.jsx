import { useNavigate } from 'react-router-dom'
import { Home, ArrowLeft, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { Brand } from '../components/layout/Brand.jsx'
import { Button } from '../components/ui/Button.jsx'

export default function NotFound() {
  const navigate = useNavigate()
  const { isAuthenticated, homePath } = useAuth()

  return (
    <div className="not-found">
      <div className="stack gap-5" style={{ maxWidth: 540, alignItems: 'center' }}>
        <Brand />
        <div className="not-found__code">404</div>
        <h1 className="pagehead__title text-center">This page could not be found</h1>
        <p className="text-muted text-center">
          The page you are looking for may have been moved, renamed or never existed. Let&apos;s get
          you back on track.
        </p>
        <div className="row gap-3 wrap" style={{ justifyContent: 'center' }}>
          <Button to="/" icon={Home}>
            Back to home
          </Button>
          {isAuthenticated && (
            <Button to={homePath} variant="secondary" icon={LayoutDashboard}>
              Go to dashboard
            </Button>
          )}
          <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
