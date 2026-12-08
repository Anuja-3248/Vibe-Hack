import { cn } from '../../lib/utils'
import { usePrefersReducedMotion } from '../reactbits/usePrefersReducedMotion'

/**
 * 21st.dev Shine Border (Magic UI @dillionverma/shine-border, Tailwind v4).
 * Renders a restrained hairline perimeter sheen inside a `relative overflow-hidden` card.
 */
export function ShineBorder({
  borderWidth = 1.5,
  duration = 16,
  shineColor = ['#0D9488', '#38BDF8', '#14B8A6'],
  className,
  style,
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const colorStop = Array.isArray(shineColor) ? shineColor.join(',') : shineColor

  if (prefersReducedMotion) return null

  return (
    <div
      aria-hidden="true"
      style={{
        '--border-width': `${borderWidth}px`,
        '--duration': `${duration}s`,
        backgroundImage: `radial-gradient(transparent, transparent, ${colorStop}, transparent, transparent)`,
        backgroundSize: '300% 300%',
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
        padding: 'var(--border-width)',
        ...style,
      }}
      className={cn(
        'pointer-events-none absolute inset-0 z-10 size-full rounded-[inherit] will-change-[background-position] animate-shine-pulse',
        className,
      )}
    />
  )
}
