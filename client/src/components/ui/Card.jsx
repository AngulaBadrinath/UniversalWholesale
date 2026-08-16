export function Card({ children, as: Tag = 'article', variant = 'default', hoverable = false, className = '' }) {
  const classes = [
    'surface-card',
    variant !== 'default' ? `surface-card--${variant}` : '',
    hoverable ? 'surface-card--hoverable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return <Tag className={classes}>{children}</Tag>
}

export function CardHeader({ children, className = '' }) {
  return <div className={`surface-card__header ${className}`.trim()}>{children}</div>
}

export function CardBody({ children, className = '' }) {
  return <div className={`surface-card__body ${className}`.trim()}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return <div className={`surface-card__footer ${className}`.trim()}>{children}</div>
}

export function StatsCard({ label, value, icon: Icon, trend, trendDirection = 'up', className = '' }) {
  return (
    <article className={`surface-card surface-card--stats ${className}`.trim()}>
      <div className="surface-card__stats-icon">
        {Icon && <Icon aria-hidden="true" />}
      </div>
      <div className="surface-card__stats-content">
        <small>{label}</small>
        <h3>{value}</h3>
        {trend && (
          <span className={`surface-card__trend surface-card__trend--${trendDirection}`}>{trend}</span>
        )}
      </div>
    </article>
  )
}

export function TableCard({ title, actions, children, className = '' }) {
  return (
    <div className={`surface-card surface-card--table ${className}`.trim()}>
      {(title || actions) && (
        <div className="surface-card__header">
          {title && <h3>{title}</h3>}
          {actions && <div className="surface-card__actions">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}