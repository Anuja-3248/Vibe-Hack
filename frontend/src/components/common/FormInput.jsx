/**
 * Reusable text/email form input with optional leading Lucide icon and inline validation error.
 */
export function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  required = false,
  autoComplete,
  disabled = false,
  icon: Icon,
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helperText && !error ? `${id}-helper` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#0F172A]">
        {label}
        {required && (
          <span className="ml-1 text-[#DC2626]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        {Icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId || helperId}
          className={`block w-full rounded-lg border bg-white py-2.5 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
              : 'border-[#E2E8F0] focus:border-[#0D9488] focus:ring-teal-100'
          } disabled:bg-slate-50 disabled:text-slate-500`}
        />
      </div>
      {error && (
        <p id={errorId} className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className="text-xs text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  )
}
