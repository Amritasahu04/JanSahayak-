import { Link } from 'react-router-dom'
import { Code2, Send, Share2, Mail, Phone, MapPin } from 'lucide-react'
import { Brand } from './Brand.jsx'

const COLUMNS = [
  {
    title: 'Platform',
    links: [
      { to: '/about', label: 'About JanSahayak' },
      { to: '/how-it-works', label: 'How it works' },
      { to: '/contact', label: 'Contact' },
      { to: '/register', label: 'Create account' },
    ],
  },
  {
    title: 'Citizens',
    links: [
      { to: '/citizen/complaints/new', label: 'Report an issue' },
      { to: '/citizen/complaints', label: 'Track complaints' },
      { to: '/citizen', label: 'Citizen dashboard' },
      { to: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Civic Team',
    links: [
      { to: '/admin', label: 'Admin dashboard' },
      { to: '/admin/complaints', label: 'Complaint management' },
      { to: '/admin/analytics', label: 'Analytics' },
      { to: '/admin/map', label: 'City map' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="pfoot">
      <div className="container">
        <div className="pfoot__grid">
          <div>
            <Brand inverse to="/" />
            <p className="pfoot__about">
              A Civic Intelligence &amp; Public Grievance Monitoring Platform connecting citizens
              with the departments responsible for resolving local issues.
            </p>
            <div className="row gap-3 mt-4" style={{ flexWrap: 'wrap' }}>
              <span className="row gap-2 text-xs">
                <Mail size={14} aria-hidden="true" /> support@jansahayak.gov
              </span>
              <span className="row gap-2 text-xs">
                <Phone size={14} aria-hidden="true" /> 1800-345-6789
              </span>
              <span className="row gap-2 text-xs">
                <MapPin size={14} aria-hidden="true" /> Municipal HQ
              </span>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="pfoot__col-title">{col.title}</h4>
              <ul className="pfoot__list">
                {col.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pfoot__bottom">
          <span>© {new Date().getFullYear()} JanSahayak. Built for transparent civic governance.</span>
          <div className="pfoot__socials">
            <a className="pfoot__social" href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
              <Code2 size={17} />
            </a>
            <a className="pfoot__social" href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
              <Send size={17} />
            </a>
            <a className="pfoot__social" href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Share2 size={17} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
