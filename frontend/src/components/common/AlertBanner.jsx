import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

const ALERT_STYLES = {
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-[#DC2626]',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-[#F59E0B]',
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-[#16A34A]',
  },
  info: {
    container: 'border-teal-200 bg-teal-50 text-slate-800',
    icon: Info,
    iconColor: 'text-[#0D9488]',
  },
}

/**
 * Reusable inline status/error/info banner for forms and pages.
 */
export function AlertBanner({ variant = 'info', title, message, className = '' }) {
  const style = ALERT_STYLES[variant] || ALERT_STYLES.info
  const Icon = style.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className="leading-relaxed">{message}</p>}
      </div>
    </div>
  )
}
