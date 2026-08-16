import { formatCurrency } from '@/utils/formatCurrency'

export { formatCurrency }

export function Price({ amount, originalAmount, className = '' }) {
  const formatted = formatCurrency(amount)

  return (
    <div className={`price ${className}`.trim()}>
      <span className="price__current">{formatted}</span>
      {originalAmount && originalAmount > amount && (
        <span className="price__original">{formatCurrency(originalAmount)}</span>
      )}
    </div>
  )
}