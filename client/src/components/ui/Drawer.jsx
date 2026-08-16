import { useCallback, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'

const SIDE_ANIMATIONS = {
  left: { x: '-100%', y: 0 },
  right: { x: '100%', y: 0 },
  top: { x: 0, y: '-100%' },
  bottom: { x: 0, y: '100%' },
}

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

export function Drawer({
  open,
  onClose,
  title,
  children,
  side = 'right',
  className = '',
  size = 'md',
  hideCloseButton = false,
}) {
  const drawerRef = useRef(null)
  const titleId = useId()

  useBodyScrollLock(open)
  useFocusTrap(open, drawerRef)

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

  const animation = SIDE_ANIMATIONS[side] || SIDE_ANIMATIONS.right

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="drawer-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleOverlayClick}
        >
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`drawer drawer--${side} drawer--size-${size} ${className}`.trim()}
            initial={animation}
            animate={{ x: 0, y: 0 }}
            exit={animation}
            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
          >
            <div className="drawer__header">
              <h2 id={titleId}>{title}</h2>
              {!hideCloseButton && (
                <button
                  className="icon-button"
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                >
                  <FiX aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="drawer__body">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}