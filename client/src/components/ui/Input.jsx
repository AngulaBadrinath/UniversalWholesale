import { forwardRef, useId } from 'react'

const baseFieldClass = 'field__input'

function FieldWrapper({ label, hint, error, id, required, children }) {
  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required && <span className="field__required" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export const Input = forwardRef(function Input(
  { label, error, hint, className = '', id, required, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || props.name || autoId

  return (
    <FieldWrapper label={label} hint={hint} error={error} id={inputId} required={required}>
      <input
        ref={ref}
        id={inputId}
        className={`${baseFieldClass} ${error ? 'field__input--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        required={required}
        {...props}
      />
    </FieldWrapper>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className = '', id, required, rows = 4, ...props },
  ref,
) {
  const autoId = useId()
  const textareaId = id || props.name || autoId

  return (
    <FieldWrapper label={label} hint={hint} error={error} id={textareaId} required={required}>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={`field__textarea ${error ? 'field__input--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined
        }
        required={required}
        {...props}
      />
    </FieldWrapper>
  )
})

export const Select = forwardRef(function Select(
  { label, error, hint, className = '', id, required, children, ...props },
  ref,
) {
  const autoId = useId()
  const selectId = id || props.name || autoId

  return (
    <FieldWrapper label={label} hint={hint} error={error} id={selectId} required={required}>
      <select
        ref={ref}
        id={selectId}
        className={`field__select ${error ? 'field__input--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined
        }
        required={required}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  )
})

export function Checkbox({ label, error, hint, id, className = '', ...props }) {
  const autoId = useId()
  const checkboxId = id || props.name || autoId

  return (
    <div className={`field field--inline ${className}`.trim()}>
      <label className="field__checkbox" htmlFor={checkboxId}>
        <input
          type="checkbox"
          id={checkboxId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${checkboxId}-error` : hint ? `${checkboxId}-hint` : undefined
          }
          {...props}
        />
        <span>{label}</span>
      </label>
      {hint && !error && (
        <p className="field__hint" id={`${checkboxId}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${checkboxId}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function Radio({ label, description, id, className = '', ...props }) {
  const autoId = useId()
  const radioId = id || props.name || autoId

  return (
    <div className={`field field--inline ${className}`.trim()}>
      <label className="field__radio" htmlFor={radioId}>
        <input type="radio" id={radioId} {...props} />
        <span>
          <strong>{label}</strong>
          {description && <small>{description}</small>}
        </span>
      </label>
    </div>
  )
}

export function Switch({ label, id, checked, onChange, className = '', ...props }) {
  const autoId = useId()
  const switchId = id || props.name || autoId

  return (
    <div className={`field field--inline ${className}`.trim()}>
      <label className="field__switch" htmlFor={switchId}>
        <input
          type="checkbox"
          role="switch"
          id={switchId}
          checked={checked}
          onChange={onChange}
          {...props}
        />
        <span className="field__switch-track" aria-hidden="true">
          <span className="field__switch-thumb" />
        </span>
        <span>{label}</span>
      </label>
    </div>
  )
}