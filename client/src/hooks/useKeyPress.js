import { useEffect, useRef } from 'react'

/**
 * Invokes a callback when a specific keyboard key is pressed.
 * Useful for Escape-to-close and other keyboard interactions.
 * Uses a ref so the effect never re-subscribes when the handler identity changes.
 */
export function useKeyPress(targetKey, handler, { enabled = true } = {}) {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  useEffect(() => {
    if (!enabled) return

    function onKeyDown(event) {
      if (event.key === targetKey) handlerRef.current(event)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [targetKey, enabled])
}