import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import { PasswordInput } from '../../components/common/PasswordInput'
import { formatAuthError, useAuth } from '../../context/authContextObject'
import { AuthLayout } from '../../layouts/AuthLayout'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getInitialUrlAuthError() {
  if (typeof window === 'undefined') return ''
  const searchParams = new URLSearchParams(window.location.search)
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const rawError =
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    searchParams.get('error') ||
    hashParams.get('error')
  return rawError ? decodeURIComponent(rawError.replace(/\+/g, ' ')) : ''
}

/**
 * CAMPORA Login page backed by real Supabase Auth + optional password reset flow.
 */
export function LoginPage() {
  const { signIn, sendPasswordReset } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'forgot'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(getInitialUrlAuthError)
  const [resetSuccess, setResetSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateLogin = () => {
    const errors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }

    return errors
  }

  const validateReset = () => {
    const errors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.'
    }

    return errors
  }

  const handleLoginSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setResetSuccess('')

    const errors = validateLogin()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Please correct the highlighted fields before continuing.')
      return
    }

    setIsSubmitting(true)
    try {
      await signIn({ email, password })
      // Role-based redirect happens automatically via PublicAuthRoute once profile loads.
    } catch (error) {
      setFormError(formatAuthError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setResetSuccess('')

    const errors = validateReset()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Enter your registered email address to receive a reset link.')
      return
    }

    setIsSubmitting(true)
    try {
      await sendPasswordReset(email)
      setResetSuccess(
        'If an account exists for that email, a password reset link has been sent to your inbox.',
      )
    } catch (error) {
      setFormError(formatAuthError(error, 'Could not send password reset email.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setFieldErrors({})
    setFormError('')
    setResetSuccess('')
  }

  return (
    <AuthLayout
      title={mode === 'login' ? 'Sign in to CAMPORA' : 'Reset your password'}
      subtitle={
        mode === 'login'
          ? 'Enter your campus email and password to access your dashboard.'
          : 'Enter your registered campus email and we will send you a recovery link.'
      }
    >
      {mode === 'login' ? (
        <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
          {formError && <AlertBanner variant="error" message={formError} />}

          <FormInput
            id="login-email"
            label="Email"
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }))
              }
            }}
            placeholder="you@campus.edu"
            required
            autoComplete="email"
            error={fieldErrors.email}
            disabled={isSubmitting}
          />

          <PasswordInput
            id="login-password"
            label="Password"
            icon={Lock}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: '' }))
              }
            }}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
            error={fieldErrors.password}
            disabled={isSubmitting}
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <div className="pt-1">
            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Login'}
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
          {formError && <AlertBanner variant="error" message={formError} />}
          {resetSuccess && (
            <AlertBanner
              variant="success"
              title="Reset email requested"
              message={resetSuccess}
            />
          )}

          <FormInput
            id="reset-email"
            label="Campus Email"
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }))
              }
            }}
            placeholder="you@campus.edu"
            required
            autoComplete="email"
            error={fieldErrors.email}
            disabled={isSubmitting}
          />

          <div className="flex flex-col gap-2.5 pt-1">
            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Sending Link...' : 'Send Password Reset Link'}
            </Button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Back to Login
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-slate-600">
        New student on campus?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#0D9488] hover:text-[#0F766E] hover:underline"
        >
          Register a student account
        </Link>
      </div>
    </AuthLayout>
  )
}
