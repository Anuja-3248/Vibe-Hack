import { useRef } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react'
import { cn } from '../../lib/utils'
import { usePrefersReducedMotion } from '../reactbits/usePrefersReducedMotion'
import { useFinePointer } from './useFinePointer'

const DEFAULT_SPRING = {
  stiffness: 260,
  damping: 26,
  mass: 0.5,
}

/**
 * 21st.dev Tilt Card (Motion Primitives @ibelick/tilt).
 * Provides subtle 3D cursor-reactive perspective with reduced-motion and touch guards.
 */
export function Tilt({
  children,
  className,
  style,
  rotationFactor = 7,
  isReverse = false,
  springOptions = DEFAULT_SPRING,
  disabled = false,
  ...props
}) {
  const ref = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const isFinePointer = useFinePointer()
  const isInteractive = !disabled && !prefersReducedMotion && isFinePointer

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const xSpring = useSpring(x, springOptions)
  const ySpring = useSpring(y, springOptions)

  const rotateX = useTransform(
    ySpring,
    [-0.5, 0.5],
    isReverse
      ? [rotationFactor, -rotationFactor]
      : [-rotationFactor, rotationFactor],
  )
  const rotateY = useTransform(
    xSpring,
    [-0.5, 0.5],
    isReverse
      ? [-rotationFactor, rotationFactor]
      : [rotationFactor, -rotationFactor],
  )

  const transform = useMotionTemplate`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`

  const handleMouseMove = (event) => {
    if (!isInteractive || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    x.set(mouseX / rect.width - 0.5)
    y.set(mouseY / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        isInteractive
          ? {
              transformStyle: 'preserve-3d',
              transform,
              ...style,
            }
          : style
      }
      className={cn('will-change-transform', className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}
