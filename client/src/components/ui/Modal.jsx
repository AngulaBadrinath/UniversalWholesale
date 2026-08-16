import { useCallback, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'

function useBodyScrollLock(open) {
  useEffect(() => {
    if (!open) return

    const { body } = document
    const scrollbarWidth = window.innerWidth - body.clientWidth

    body.style.overflow = 'hidden'
    body.style.paddingRight = `${scrollbarWidth}px`

    return () => {
      body.style.overflow = ''
      body.style.paddingRight = ''
    }
  }, [open])
}

function useFocusTrap(open, ref) {
  useEffect(() => {
    if (!open) return

    const previouslyFocused = document.activeElement

    function handleFocus(event) {
      const container = ref.current
      if (!container) return

      const focusable = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!container.contains(event.target)) {
        first?.focus()
      } else if (event.target === last && event.shiftKey) {
        first?.focus()
      } else if (event.target === first && !event.shiftKey) {
        last?.focus()
      }
    }

    document.addEventListener('keydown', handleFocus, true)
    ref.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleFocus, true)
      previouslyFocused?.focus?.()
    }
  }, [open, ref])
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className = '',
  size = 'md',
  hideCloseButton = false,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useBodyScrollLock(open)
  useFocusTrap(open, dialogRef)

  const handleOverlayClick = useCallback(
    (event) => {
      if (event.target === event.currentTarget) {
        onClose?.()
      }
    },
    [onClose],
  )

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleOverlayClick}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`modal modal--${size} ${className}`.trim()}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="modal__header">
              <h2 id={titleId}>{title}</h2>
              {!hideCloseButton && (
                <button
                  className="icon-button"
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                >
                  <FiX aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="modal__body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}