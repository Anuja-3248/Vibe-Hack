import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'
import { cn } from '../../lib/utils'
import { usePrefersReducedMotion } from '../reactbits/usePrefersReducedMotion'
import { useFinePointer } from './useFinePointer'

const DEFAULT_SPRING = { bounce: 0, stiffness: 220, damping: 28 }

/**
 * 21st.dev Spotlight (Motion Primitives @ibelick/spotlight).
 * Renders inside a `relative overflow-hidden` card and tracks pointer coordinates on parentElement.
 */
export function Spotlight({
  className,
  size = 240,
  color = 'rgba(13, 148, 136, 0.14)',
  springOptions = DEFAULT_SPRING,
}) {
  const containerRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)
  const prefersReducedMotion = usePrefersReducedMotion()
  const isFinePointer = useFinePointer()
  const isEnabled = !prefersReducedMotion && isFinePointer

  const mouseX = useSpring(0, springOptions)
  const mouseY = useSpring(0, springOptions)

  const spotlightLeft = useTransform(mouseX, (x) => `${x - size / 2}px`)
  const spotlightTop = useTransform(mouseY, (y) => `${y - size / 2}px`)

  const handleMouseMove = useCallback(
    (event) => {
      const parent = containerRef.current?.parentElement
      if (!parent) return
      const { left, top } = parent.getBoundingClientRect()
      mouseX.set(event.clientX - left)
      mouseY.set(event.clientY - top)
    },
    [mouseX, mouseY],
  )

  useEffect(() => {
    if (!isEnabled) return undefined
    const parent = containerRef.current?.parentElement
    if (!parent) return undefined

    const onEnter = (event) => {
      handleMouseMove(event)
      setIsHovered(true)
    }
    const onLeave = () => setIsHovered(false)

    parent.addEventListener('mousemove', handleMouseMove)
    parent.addEventListener('mouseenter', onEnter)
    parent.addEventListener('mouseleave', onLeave)

    return () => {
      parent.removeEventListener('mousemove', handleMouseMove)
      parent.removeEventListener('mouseenter', onEnter)
      parent.removeEventListener('mouseleave', onLeave)
    }
  }, [handleMouseMove, isEnabled])

  if (!isEnabled) return null

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute rounded-full transition-opacity duration-300',
        isHovered ? 'opacity-100' : 'opacity-0',
        className,
      )}
      style={{
        width: size,
        height: size,
        left: spotlightLeft,
        top: spotlightTop,
        background: `radial-gradient(circle at center, ${color} 0%, rgba(20, 184, 166, 0.06) 45%, transparent 72%)`,
      }}
    />
  )
}
