import { Loader2 } from 'lucide-react'
import { Magnetic } from '../ui/Magnetic'

const VARIANT_CLASSES = {
  primary:
    'bg-[#0D9488] text-white hover:bg-[#0F766E] border border-transparent shadow-xs focus-visible:ring-[#0D9488]',
  secondary:
    'bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50 shadow-xs focus-visible:ring-[#0F172A]',
  navy:
    'bg-[#1E293B] text-white hover:bg-[#0F172A] border border-slate-700 focus-visible:ring-[#0D9488]',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent focus-visible:ring-[#0D9488]',
}

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

/**
 * Reusable primary/secondary button with built-in loading state.
 */
export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  magnetic = false,
  className = '',
  ...props
}) {
  const variantStyles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
  const sizeStyles = SIZE_CLASSES[size] || SIZE_CLASSES.md

  const buttonNode = (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantStyles} ${sizeStyles} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )

  if (magnetic && !disabled && !loading) {
    return (
      <Magnetic className={fullWidth ? 'w-full' : undefined}>
        {buttonNode}
      </Magnetic>
    )
  }

  return buttonNode
}
