import { Link } from 'react-router-dom'
import { Spinner } from './Spinner'

const VARIANTS = {
  primary: 'button--primary',
  secondary: 'button--secondary',
  soft: 'button--soft',
  danger: 'button--danger',
  ghost: 'button--ghost',
}

const SIZES = {
  sm: 'button--sm',
  md: 'button--md',
  lg: 'button--lg',
}

export function Button({
  children,
  className = '',
  to,
  as,
  type = 'button',
  variant,
  size,
  loading = false,
  disabled = false,
  iconOnly = false,
  fullWidth = false,
  'aria-label': ariaLabel,
  ...props
}) {
  const isDisabled = disabled || loading

  // Detect existing variant class in className for backward compatibility
  const hasVariantClass = Object.values(VARIANTS).some((cls) => className.includes(cls))
  const hasSizeClass = Object.values(SIZES).some((cls) => className.includes(cls))

  const resolvedVariant = hasVariantClass ? '' : VARIANTS[variant || 'primary'] || ''
  const resolvedSize = hasSizeClass ? '' : SIZES[size || 'md'] || ''

  const classes = [
    'button',
    resolvedVariant,
    resolvedSize,
    iconOnly ? 'button--icon-only' : '',
    fullWidth || className.includes('button--full') ? 'button--full-width' : '',
    isDisabled ? 'button--disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = loading ? (
    <>
      <Spinner size="sm" label="Loading" />
      <span className="button__label">Please wait...</span>
    </>
  ) : (
    children
  )

  if (to) {
    return (
      <Link className={classes} to={to} aria-label={ariaLabel} {...props}>
        {content}
      </Link>
    )
  }

  if (as === 'a') {
    return (
      <a
        className={classes}
        aria-label={ariaLabel}
        aria-disabled={isDisabled || undefined}
        {...props}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={classes}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      {...props}
    >
      {content}
    </button>
  )
}