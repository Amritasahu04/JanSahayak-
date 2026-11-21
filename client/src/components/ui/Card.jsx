export function Card({ as: Tag = 'section', pad = false, flat = false, raised = false, hover = false, className = '', children, ...rest }) {
  const classes = [
    'card',
    pad ? 'card--pad' : '',
    flat ? 'card--flat' : '',
    raised ? 'card--raised' : '',
    hover ? 'card--hover' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  )
}

export function CardHead({ title, subtitle, icon: Icon, actions, className = '' }) {
  return (
    <header className={`card-head ${className}`}>
      <div className="grow">
        <h3 className="card-head__title">
          {Icon && <Icon size={18} aria-hidden="true" />}
          {title}
        </h3>
        {subtitle && <p className="card-head__sub">{subtitle}</p>}
      </div>
      {actions && <div className="row gap-2">{actions}</div>}
    </header>
  )
}

export function CardBody({ tight = false, className = '', children, ...rest }) {
  return (
    <div className={`card-body ${tight ? 'card-body--tight' : ''} ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function CardFoot({ className = '', children }) {
  return <footer className={`card-foot ${className}`}>{children}</footer>
}
