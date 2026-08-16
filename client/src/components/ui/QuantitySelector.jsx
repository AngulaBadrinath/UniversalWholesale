import { FiMinus, FiPlus } from 'react-icons/fi'

export function QuantitySelector({ value, onChange, min = 1, max = 99, className = '' }) {
  const decrement = () => {
    if (value > min) onChange(value - 1)
  }

  const increment = () => {
    if (value < max) onChange(value + 1)
  }

  return (
    <div className={`quantity-selector ${className}`.trim()}>
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <FiMinus aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={increment}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <FiPlus aria-hidden="true" />
      </button>
    </div>
  )
}