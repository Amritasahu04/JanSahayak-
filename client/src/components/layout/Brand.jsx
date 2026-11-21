import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'

export function Brand({ to = '/', inverse = false, compact = false, showTag = true }) {
  const content = (
    <>
      <span className={`brand__mark ${compact ? 'brand__mark--sm' : ''}`}>
        <Landmark size={compact ? 17 : 20} aria-hidden="true" />
      </span>
      <span className="brand__text">
        JanSahayak
        {showTag && <small>Civic Intelligence</small>}
      </span>
    </>
  )

  const className = `brand ${inverse ? 'brand--inverse' : ''}`

  if (to) {
    return (
      <Link to={to} className={className} aria-label="JanSahayak home">
        {content}
      </Link>
    )
  }
  return <span className={className}>{content}</span>
}
