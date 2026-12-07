import { Loader2 } from 'lucide-react'

/**
 * Reusable loading indicator for async states.
 */
export function LoadingSpinner({ label = 'Loading...', size = 'md', className = '' }) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 text-sm font-medium text-slate-600 ${className}`}
    >
      <Loader2 className={`${iconSize} animate-spin text-[#0D9488]`} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
