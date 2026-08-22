import { forwardRef, useState, useEffect } from 'react'
import { formatUsPhoneInput, cleanUsPhoneDigits } from '../../utils/phone'
import '../../styles/components/us-phone-input.css'

export const USPhoneInput = forwardRef(function USPhoneInput(
  {
    label = 'Phone Number',
    value = '',
    onChange,
    onBlur,
    error,
    placeholder = '(555) 000-0000',
    required = false,
    disabled = false,
    id = 'us-phone-input',
    name = 'phone',
    className = '',
    helperText,
  },
  ref,
) {
  const [displayValue, setDisplayValue] = useState(() => formatUsPhoneInput(cleanUsPhoneDigits(value)))

  useEffect(() => {
    const digits = cleanUsPhoneDigits(value)
    setDisplayValue(formatUsPhoneInput(digits))
  }, [value])

  const handleChange = (e) => {
    const rawVal = e.target.value
    const digits = cleanUsPhoneDigits(rawVal)
    const formatted = formatUsPhoneInput(digits)
    setDisplayValue(formatted)

    if (onChange) {
      const canonicalVal = digits ? `+1${digits}` : ''
      e.target.value = canonicalVal
      e.target.name = name
      onChange(e)
    }
  }

  return (
    <div className={`field us-phone-field ${error ? 'field--error' : ''} ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className={`us-phone-wrapper ${error ? 'us-phone-wrapper--error' : ''}`}>
        {/* Fixed US Country Prefix */}
        <div className="us-phone-prefix" aria-label="Country code +1 United States">
          <span className="us-phone-flag" role="img" aria-label="US Flag">
            🇺🇸
          </span>
          <span className="us-phone-code">+1</span>
        </div>

        {/* Formatted Number Input */}
        <input
          ref={ref}
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          className="us-phone-input"
          value={displayValue}
          onChange={handleChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          maxLength={14} // Length of (XXX) XXX-XXXX
        />
      </div>

      {helperText && !error && <span className="field__hint">{helperText}</span>}
      {error && <span className="field__error">{typeof error === 'string' ? error : error?.message}</span>}
    </div>
  )
})
