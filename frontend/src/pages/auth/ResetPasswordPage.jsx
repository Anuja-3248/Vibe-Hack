import { Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { PasswordInput } from '../../components/common/PasswordInput'
import {
  formatAuthError,
  getDashboardPathForRole,
  useAuth,
} from '../../context/authContextObject'
import { AuthLayout } from '../../layouts/AuthLayout'

/**
 * Password update page for Supabase PASSWORD_RECOVERY email links.
 */
export function ResetPasswordPage() {
  const { session, loading, role, updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const validate = () => {
    const errors = {}
    if (!password) {
      errors.password = 'New password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.'
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSuccessMessage('')

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Please correct the highlighted fields before continuing.')
      return
    }

    setIsSubmitting(true)
    try {
      await updatePassword(password)
      setSuccessMessage('Your password has been updated successfully.')
      setPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        navigate(role ? getDashboardPathForRole(role) : '/login', { replace: true })
      }, 1200)
    } catch (error) {
      setFormError(formatAuthError(error, 'Could not update your password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Enter a new password for your CAMPORA account."
    >
      {loading ? (
        <div className="py-8 text-center">
          <LoadingSpinner label="Verifying recovery link..." />
        </div>
      ) : !session ? (
        <div className="space-y-4">
          <AlertBanner
            variant="warning"
            title="Recovery session expired or missing"
            message="Please request a fresh password reset link from the login page."
          />
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
          >
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && <AlertBanner variant="error" message={formError} />}
          {successMessage && (
            <AlertBanner variant="success" message={successMessage} />
          )}

          <PasswordInput
            id="reset-new-password"
            label="New Password"
            icon={Lock}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: '' }))
              }
            }}
            placeholder="Minimum 6 characters"
            required
            autoComplete="new-password"
            error={fieldErrors.password}
            disabled={isSubmitting}
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm New Password"
            icon={Lock}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }))
              }
            }}
            placeholder="Re-enter your new password"
            required
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
          />

          <div className="pt-2">
            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Updating Password...' : 'Update Password'}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
