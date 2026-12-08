import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '../../lib/utils'
import { usePrefersReducedMotion } from '../reactbits/usePrefersReducedMotion'
import { useFinePointer } from './useFinePointer'

function getEntryDirection(event, element) {
  const { width: w, height: h, left, top } = element.getBoundingClientRect()
  const x = event.clientX - left - (w / 2) * (w > h ? h / w : 1)
  const y = event.clientY - top - (h / 2) * (h > w ? w / h : 1)
  return Math.round(Math.atan2(y, x) / 1.57079633 + 5) % 4
}

const DIRECTION_MAP = ['top', 'right', 'bottom', 'left']

/**
 * 21st.dev Direction Aware Hover (Aceternity UI @manuarora700/direction-aware-hover).
 * Adapted with keyboard focus-within, touch fallback, and reduced-motion accessibility.
 */
export function DirectionAwareHover({
  imageUrl,
  imageAlt = 'Campus complaint visual',
  children,
  staticHeader,
  staticFooter,
  className,
  childrenClassName,
  imageClassName,
  onClick,
  ariaLabel,
}) {
  const ref = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const isFinePointer = useFinePointer()
  const [direction, setDirection] = useState('left')
  const [isActive, setIsActive] = useState(false)

  const handleMouseEnter = (event) => {
    if (!ref.current || !isFinePointer) return
    const idx = getEntryDirection(event, ref.current)
    setDirection(DIRECTION_MAP[idx] || 'left')
    setIsActive(true)
  }

  const handleMouseLeave = () => {
    if (!isFinePointer) return
    setIsActive(false)
  }

  const showOverlay = prefersReducedMotion || !isFinePointer ? true : isActive

  const offset = prefersReducedMotion
    ? { x: 0, y: 0 }
    : {
        x: direction === 'left' ? -24 : direction === 'right' ? 24 : 0,
        y: direction === 'top' ? -24 : direction === 'bottom' ? 24 : 0,
      }

  const interactiveProps = onClick
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': ariaLabel,
        onClick,
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onClick()
          }
        },
      }
    : {}

  return (
    <div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      {...interactiveProps}
      className={cn(
        'group/card relative h-60 w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] shadow-xs transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2',
        onClick ? 'cursor-pointer' : '',
        className,
      )}
    >
      <img
        src={imageUrl}
        alt={imageAlt}
        className={cn(
          'h-full w-full object-cover transition-transform duration-300 ease-out',
          !prefersReducedMotion && 'group-hover/card:scale-[1.03]',
          imageClassName,
        )}
      />

      {/* Base legible navy gradient so static header/footer always read cleanly on touch/keyboard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/35 to-[#0F172A]/30"
      />

      {staticHeader && (
        <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 z-10">
          {staticHeader}
        </div>
      )}

      {staticFooter && !showOverlay && (
        <div className="pointer-events-none absolute right-4 bottom-3.5 left-4 z-10">
          {staticFooter}
        </div>
      )}

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 1, x: 0, y: 0 }
                : { opacity: 0, x: offset.x, y: offset.y }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: offset.x, y: offset.y }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
            className={cn(
              'pointer-events-none absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/75 to-[#0D9488]/20 p-4 text-white',
              childrenClassName,
            )}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
