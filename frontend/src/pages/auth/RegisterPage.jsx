import { Lock, Mail, ShieldAlert, User } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import { PasswordInput } from '../../components/common/PasswordInput'
import { formatAuthError, useAuth } from '../../context/authContextObject'
import { AuthLayout } from '../../layouts/AuthLayout'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * CAMPORA Student Registration page (public registration always provisions student accounts).
 */
export function RegisterPage() {
  const { signUpStudent } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [successNotice, setSuccessNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = () => {
    const errors = {}
    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      errors.fullName = 'Full name is required.'
    } else if (trimmedName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.'
    }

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

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSuccessNotice('')

    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Please correct the highlighted fields before continuing.')
      return
    }

    setIsSubmitting(true)
    try {
      const data = await signUpStudent({ fullName, email, password })

      // Supabase returns identities: [] when an already-registered email is used with confirmations enabled
      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setFormError(
          'An account with this email already exists. Please sign in or reset your password.',
        )
        return
      }

      if (data?.session) {
        // Auto-confirmed session: PublicAuthRoute redirects to /student/dashboard once profile loads.
        setSuccessNotice('Student account created! Redirecting to your dashboard...')
      } else {
        setSuccessNotice(
          `Registration successful! We sent a verification link to ${email.trim()}. Please confirm your email before logging in.`,
        )
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      setFormError(formatAuthError(error, 'Could not complete registration.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Student Registration"
      subtitle="Create your CAMPORA student account to report and track campus issues."
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]"
          aria-hidden="true"
        />
        <p>
          <span className="font-semibold text-[#0F172A]">Students only:</span>{' '}
          Public registration creates student accounts. Administrator and
          Maintenance Staff accounts are provisioned by campus administration.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <AlertBanner variant="error" message={formError} />}
        {successNotice && (
          <AlertBanner
            variant="success"
            title="Account created"
            message={successNotice}
          />
        )}

        <FormInput
          id="register-full-name"
          label="Full Name"
          type="text"
          icon={User}
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            if (fieldErrors.fullName) {
              setFieldErrors((prev) => ({ ...prev, fullName: '' }))
            }
          }}
          placeholder="e.g. Anuja Pawar"
          required
          autoComplete="name"
          error={fieldErrors.fullName}
          disabled={isSubmitting}
        />

        <FormInput
          id="register-email"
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
          id="register-password"
          label="Password"
          icon={Lock}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: '' }))
            }
          }}
          placeholder="Create a password"
          helperText="Minimum 6 characters."
          required
          autoComplete="new-password"
          error={fieldErrors.password}
          disabled={isSubmitting}
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          icon={Lock}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }))
            }
          }}
          placeholder="Re-enter your password"
          required
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          disabled={isSubmitting}
        />

        <div className="pt-2">
          <Button type="submit" fullWidth loading={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Register as Student'}
          </Button>
        </div>
      </form>

      <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#0D9488] hover:text-[#0F766E] hover:underline"
        >
          Login here
        </Link>
      </div>
    </AuthLayout>
  )
}
