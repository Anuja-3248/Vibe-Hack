import { useEffect, useState } from 'react'

/**
 * Returns true when the primary input device supports fine hover/pointer tracking.
 */
export function useFinePointer() {
  const [isFinePointer, setIsFinePointer] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const onChange = (event) => setIsFinePointer(event.matches)
    mediaQuery.addEventListener('change', onChange)
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [])

  return isFinePointer
}
