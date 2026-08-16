export function Spinner({ size = 'md', label = 'Loading', className = '' }) {
  return (
    <span className={`spinner spinner--${size} ${className}`.trim()} role="status">
      <span className="u-sr-only">{label}</span>
    </span>
  )
}