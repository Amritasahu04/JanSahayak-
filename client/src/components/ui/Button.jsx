import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const variantClass = {
  primary: 'btn--primary',
  secondary: 'btn--secondary',
  ghost: 'btn--ghost',
  danger: 'btn--danger',
  teal: 'btn--teal',
  dark: 'btn--dark',
  inverse: 'btn--outline-inverse',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  block = false,
  to,
  href,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    variantClass[variant] || variantClass.primary,
    size !== 'md' ? `btn--${size}` : '',
    block ? 'btn--block' : '',
    !children && Icon ? 'btn--icon' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {loading ? (
        <Loader2 size={16} className="btn__spin" style={{ animation: 'js-spin .7s linear infinite' }} />
      ) : (
        Icon && <Icon size={size === 'sm' ? 15 : 17} aria-hidden="true" />
      )}
      {children}
      {IconRight && !loading && <IconRight size={size === 'sm' ? 15 : 17} aria-hidden="true" />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} className={classes} disabled={loading || rest.disabled} {...rest}>
      {content}
    </button>
  )
}
