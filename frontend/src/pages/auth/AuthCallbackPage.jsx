import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import {
  formatAuthError,
  getDashboardPathForRole,
  useAuth,
} from '../../context/authContextObject'
import { AuthLayout } from '../../layouts/AuthLayout'
import { supabase } from '../../supabaseClient'

/**
 * Handles Supabase Auth email confirmation, PKCE code exchange, and token_hash OTP links
 * routed to /auth/callback or /auth/confirm.
 */
export function AuthCallbackPage() {
  const { session, role, loading, profileError } = useAuth()
  const navigate = useNavigate()
  const [callbackError, setCallbackError] = useState('')
  const [statusMessage, setStatusMessage] = useState(
    'Verifying your email confirmation link...',
  )
  const [doneVerifying, setDoneVerifying] = useState(false)

  useEffect(() => {
    let active = true

    async function processCallback() {
      const searchParams = new URLSearchParams(window.location.search)
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))

      const urlError =
        searchParams.get('error_description') ||
        hashParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error')

      if (urlError) {
        if (active) {
          setCallbackError(decodeURIComponent(urlError.replace(/\+/g, ' ')))
          setDoneVerifying(true)
        }
        return
      }

      const code = searchParams.get('code')
      const tokenHash = searchParams.get('token_hash')
      const type = searchParams.get('type')

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
          if (active) {
            setStatusMessage('Email confirmed! Loading your CAMPORA workspace...')
          }
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type,
          })
          if (error) throw error
          if (active) {
            setStatusMessage(
              type === 'recovery'
                ? 'Recovery verified! Redirecting to reset password...'
                : 'Email confirmed! Redirecting...',
            )
          }
          if (active && type === 'recovery') {
            navigate('/reset-password', { replace: true })
            return
          }
        } else {
          // Hash tokens (#access_token=...) are handled automatically by detectSessionInUrl.
          await supabase.auth.getSession()
          if (active) {
            setStatusMessage('Verification processed. Checking your session...')
          }
        }
      } catch (err) {
        if (active) {
          setCallbackError(
            formatAuthError(
              err,
              'This verification link is invalid or has already expired.',
            ),
          )
        }
      } finally {
        if (active) {
          setDoneVerifying(true)
        }
      }
    }

    processCallback()

    return () => {
      active = false
    }
  }, [navigate])

  useEffect(() => {
    if (!doneVerifying || loading || callbackError) return
    if (session && role) {
      const timer = setTimeout(() => {
        navigate(getDashboardPathForRole(role), { replace: true })
      }, 600)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [doneVerifying, loading, callbackError, session, role, navigate])

  return (
    <AuthLayout
      title="Email Verification"
      subtitle="Completing your CAMPORA account confirmation."
    >
      {callbackError ? (
        <div className="space-y-4">
          <AlertBanner
            variant="error"
            title="Verification failed"
            message={callbackError}
          />
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
          >
            Go to Login
          </Link>
        </div>
      ) : !doneVerifying || loading ? (
        <div className="py-8 text-center">
          <LoadingSpinner label={statusMessage} size="md" />
        </div>
      ) : session && profileError ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-700">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <p className="text-sm font-semibold">Email verified, profile pending</p>
          </div>
          <AlertBanner variant="warning" message={profileError} />
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B]"
          >
            Continue to Login
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <p className="text-sm font-semibold">Email confirmed</p>
          </div>
          <AlertBanner
            variant="success"
            message={
              session
                ? 'Your account is confirmed. Redirecting to your dashboard...'
                : 'Your email is confirmed. You can now sign in with your password.'
            }
          />
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
          >
            Continue to Login
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}
