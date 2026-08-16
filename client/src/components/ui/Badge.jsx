export function Badge({ children, tone = 'brand', className = '' }) {
  return <span className={`badge badge--${tone} ${className}`.trim()}>{children}</span>
}