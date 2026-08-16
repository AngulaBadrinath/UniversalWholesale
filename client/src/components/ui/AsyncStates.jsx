import { FiAlertCircle, FiInbox, FiRefreshCw } from 'react-icons/fi'
import { Button } from './Button'
import { Skeleton } from './Skeleton'

export function PageSkeleton({ rows = 3 }) {
  return (
    <div className="page-skeleton shell" role="status" aria-label="Loading page" aria-busy="true">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} variant="text" className="page-skeleton__line" />
      ))}
    </div>
  )
}

export function EmptyState({ title, description, action, icon: Icon = FiInbox, className = '' }) {
  return (
    <div className={`async-state empty-state-container ${className}`.trim()} role="status">
      <div className="empty-state-icon-bg">
        <Icon aria-hidden="true" className="empty-state-icon" />
      </div>
      <h2 className="empty-state-title">{title}</h2>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  )
}

export function ErrorState({
  title = 'We could not load this page.',
  description = 'Please try again. If the problem continues, contact support.',
  onRetry,
  className = '',
}) {
  return (
    <div className={`async-state async-state--error ${className}`.trim()} role="alert">
      <FiAlertCircle aria-hidden="true" />
      <h2>{title}</h2>
      <p>{description}</p>
      {onRetry && (
        <Button variant="primary" onClick={onRetry}>
          <FiRefreshCw aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  )
}
