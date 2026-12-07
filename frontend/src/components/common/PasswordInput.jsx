import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

/**
 * Accessible password input with optional leading icon and show/hide visibility toggle.
 */
export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter your password',
  error,
  helperText,
  required = false,
  autoComplete = 'current-password',
  disabled = false,
  icon: Icon,
}) {
  const [isVisible, setIsVisible] = useState(false)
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
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId || helperId}
          className={`block w-full rounded-lg border bg-white py-2.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
              : 'border-[#E2E8F0] focus:border-[#0D9488] focus:ring-teal-100'
          } disabled:bg-slate-50 disabled:text-slate-500`}
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={isVisible}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-[#0F172A] focus:outline-none focus-visible:text-[#0D9488] disabled:opacity-50"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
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
