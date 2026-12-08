const STATUS_STYLES = {
  Submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  Assigned: 'bg-purple-50 text-purple-700 border-purple-200',
  'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Urgent: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
  Critical: 'bg-rose-100 text-rose-800 border-rose-300 font-semibold',
  High: 'bg-red-50 text-red-700 border-red-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
}

/**
 * Small readable status/priority badge aligned with ui-design.md.
 */
export function StatusBadge({ label, className = '' }) {
  const badgeStyle =
    STATUS_STYLES[label] || 'bg-slate-100 text-slate-700 border-slate-200'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle} ${className}`}
    >
      {label}
    </span>
  )
}
