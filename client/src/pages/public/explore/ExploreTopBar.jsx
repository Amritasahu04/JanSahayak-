import { Link } from 'react-router-dom'
import { Map as MapIcon, ShieldCheck, ChevronLeft, Layers } from 'lucide-react'
import { Brand } from '../../../components/layout/Brand.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'

export function ExploreTopBar({ isAdmin, count }) {
  return (
    <header className="explore-bar">
      <div className="explore-bar__left">
        <Link to="/" className="explore-bar__back" aria-label="Back to home">
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
        <Brand inverse to="/" />
      </div>

      <div className="explore-bar__center">
        <span className="explore-bar__pill">
          <MapIcon size={14} aria-hidden="true" />
          Explore Civic Map
        </span>
      </div>

      <div className="explore-bar__right">
        {isAdmin ? (
          <Badge tone="teal" dot>
            <ShieldCheck size={13} aria-hidden="true" /> Administrator view
          </Badge>
        ) : (
          <Badge tone="blue" dot>
            Public view
          </Badge>
        )}
        <span className="explore-bar__count">
          <Layers size={14} aria-hidden="true" />
          {count} mapped
        </span>
      </div>
    </header>
  )
}
