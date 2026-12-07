import { Landmark } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Displays the CAMPORA institutional brand mark and wordmark matching the approved mockup.
 */
export function BrandLogo({ to = '/', variant = 'light' }) {
  const isDarkSurface = variant === 'dark'

  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-150 ${
          isDarkSurface
            ? 'bg-[#0D9488]/20 text-[#14B8A6] ring-1 ring-[#14B8A6]/35 group-hover:bg-[#0D9488]/30'
            : 'bg-[#0D9488] text-white shadow-xs group-hover:bg-[#0F766E]'
        }`}
      >
        <Landmark className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-[family-name:var(--font-display)] text-[16px] font-bold tracking-tight ${
            isDarkSurface ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          CAMPORA
        </span>
        <span
          className={`mt-1 text-[11px] font-medium ${
            isDarkSurface ? 'text-[#94A3B8]' : 'text-slate-500'
          }`}
        >
          Smart Campus Issue Intelligence
        </span>
      </span>
    </Link>
  )
}
