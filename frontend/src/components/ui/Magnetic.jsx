import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { cn } from '../../lib/utils'
import { usePrefersReducedMotion } from '../reactbits/usePrefersReducedMotion'
import { useFinePointer } from './useFinePointer'

const DEFAULT_SPRING = { stiffness: 220, damping: 22, mass: 0.25 }

/**
 * 21st.dev Magnetic Button wrapper (Motion Primitives @ibelick/magnetic).
 * Applies subtle cursor attraction on fine pointers while keeping keyboard/touch navigation steady.
 */
export function Magnetic({
  children,
  className,
  intensity = 0.2,
  range = 64,
  actionArea = 'self',
  springOptions = DEFAULT_SPRING,
  disabled = false,
}) {
  const ref = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const isFinePointer = useFinePointer()
  const isInteractive = !disabled && !prefersReducedMotion && isFinePointer

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const xSpring = useSpring(x, springOptions)
  const ySpring = useSpring(y, springOptions)

  const handleMouseMove = (event) => {
    if (!isInteractive) return
    const target =
      actionArea === 'parent' && ref.current?.parentElement
        ? ref.current.parentElement
        : ref.current
    if (!target) return

    const rect = target.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    const distanceX = event.clientX - centerX
    const distanceY = event.clientY - centerY

    if (
      Math.abs(distanceX) < rect.width / 2 + range &&
      Math.abs(distanceY) < rect.height / 2 + range
    ) {
      x.set(distanceX * intensity)
      y.set(distanceY * intensity)
    } else {
      x.set(0)
      y.set(0)
    }
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  if (!isInteractive) {
    return <span className={cn('inline-flex', className)}>{children}</span>
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: xSpring, y: ySpring }}
      className={cn('inline-flex', className)}
    >
      {children}
    </motion.div>
  )
}
