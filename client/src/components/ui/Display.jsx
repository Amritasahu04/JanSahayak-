import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'
import { formatNumber, initials } from '../../lib/formatters.js'

export function IconTile({ icon: Icon, tone = 'blue', size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'icon-tile--sm' : size === 'lg' ? 'icon-tile--lg' : ''
  return (
    <span className={`icon-tile icon-tile--${tone} ${sizeClass} ${className}`}>
      <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} aria-hidden="true" />
    </span>
  )
}

export function TrendBadge({ value = 0, suffix = '', inverse = false }) {
  const up = value > 0
  const flat = value === 0
  const good = inverse ? !up : up
  const tone = flat ? 'flat' : good ? 'up' : 'down'
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={`trend trend--${tone}`}>
      <Icon size={13} aria-hidden="true" />
      {Math.abs(value)}
      {suffix}
    </span>
  )
}

export function StatCard({
  label,
  value,
  icon,
  tone = 'blue',
  hint,
  trend,
  trendSuffix = '%',
  deltaLabel,
}) {
  return (
    <article className="stat">
      <div className="stat__top">
        <IconTile icon={icon} tone={tone} />
        {trend !== undefined && <TrendBadge value={trend} suffix={trendSuffix} />}
      </div>
      <div>
        <div className="stat__value">{typeof value === 'number' ? formatNumber(value) : value}</div>
        <div className="stat__label">{label}</div>
      </div>
      {(hint || deltaLabel) && (
        <div className="stat__meta text-muted">
          <span>{deltaLabel || hint}</span>
        </div>
      )}
    </article>
  )
}

export function PageHeader({ title, subtitle, actions, eyebrow, children }) {
  return (
    <div className="pagehead">
      <div className="grow">
        {eyebrow && <span className="eyebrow mb-2">{eyebrow}</span>}
        <h1 className="pagehead__title">{title}</h1>
        {subtitle && <p className="pagehead__sub">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="pagehead__actions">{actions}</div>}
    </div>
  )
}

export function SectionTitle({ children, actions, icon: Icon }) {
  return (
    <div className="section-title between row">
      <div className="row gap-3">
        <span className="section-title__bar" aria-hidden="true" />
        <h3 className="row gap-2" style={{ fontSize: 'var(--fs-lg)' }}>
          {Icon && <Icon size={18} aria-hidden="true" />}
          {children}
        </h3>
      </div>
      {actions}
    </div>
  )
}

export function ProgressBar({ value = 0, tone = 'blue', thin = false, label, showValue = false }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className="stack gap-2">
      {(label || showValue) && (
        <div className="meter-row">
          <span className="text-sm text-muted fw-600">{label}</span>
          {showValue && <span className="text-sm fw-700 text-strong tabular">{pct}%</span>}
        </div>
      )}
      <div className={`progress ${thin ? 'progress--thin' : ''} progress--${tone}`}>
        <div className="progress__bar" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function Avatar({ name, size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'avatar--sm' : size === 'lg' ? 'avatar--lg' : ''
  return (
    <span className={`avatar ${sizeClass} ${className}`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={`tabs ${className}`} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className="tab"
          onClick={() => onChange(tab.value)}
        >
          {tab.icon && <tab.icon size={16} aria-hidden="true" />}
          {tab.label}
          {tab.count !== undefined && <span className="tab__count">{tab.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Segmented({ options, value, onChange, className = '' }) {
  return (
    <div className={`segmented ${className}`} role="group">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          className="segmented__item"
          onClick={() => onChange(opt.value)}
        >
          {opt.icon && <opt.icon size={14} aria-hidden="true" />}
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export function KV({ label, value, children }) {
  return (
    <div className="kv">
      <span className="kv__k">{label}</span>
      <span className="kv__v">{children || value}</span>
    </div>
  )
}

export function Pagination({ page, pageCount, onChange, start, end, total, itemLabel = 'items' }) {
  if (pageCount <= 1) {
    return (
      <div className="pagination">
        <span className="text-xs text-muted">
          Showing {total} {itemLabel}
        </span>
      </div>
    )
  }

  const pages = []
  const push = (p) => pages.push(p)
  const windowSize = 1
  push(1)
  for (let p = page - windowSize; p <= page + windowSize; p += 1) {
    if (p > 1 && p < pageCount) push(p)
  }
  if (pageCount > 1) push(pageCount)

  const unique = [...new Set(pages)].sort((a, b) => a - b)
  const rendered = []
  unique.forEach((p, i) => {
    if (i > 0 && p - unique[i - 1] > 1) rendered.push('gap')
    rendered.push(p)
  })

  return (
    <div className="pagination">
      <span className="text-xs text-muted">
        Showing <strong>{start + 1}</strong>–<strong>{end}</strong> of <strong>{total}</strong> {itemLabel}
      </span>
      <div className="pagination__pages">
        <button
          type="button"
          className="pagination__btn"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        {rendered.map((item, i) =>
          item === 'gap' ? (
            <span key={`gap-${i}`} className="text-muted" style={{ padding: '0 4px' }}>
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className="pagination__btn"
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onChange(item)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="pagination__btn"
          onClick={() => onChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
