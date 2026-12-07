import { LogOut, RefreshCw, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { getDashboardPathForRole, useAuth } from '../../context/authContextObject'
import { AlertBanner } from '../common/AlertBanner'
import { BrandLogo } from '../common/BrandLogo'
import { Button } from '../common/Button'
import { LoadingSpinner } from '../common/LoadingSpinner'

/**
 * Redirects already-authenticated users on /login or /register to their role dashboard.
 */
export function PublicAuthRoute() {
  const {
    session,
    user,
    profile,
    role,
    loading,
    profileError,
    isPasswordRecovery,
    refreshProfile,
    signOut,
  } = useAuth()
  const [retrying, setRetrying] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mb-5 flex justify-center">
            <BrandLogo to="/" variant="light" />
          </div>
          <LoadingSpinner label="Checking authentication status..." size="md" />
        </div>
      </div>
    )
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />
  }

  if (session && user && profile && role) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  if (session && user && (profileError || !profile)) {
    const handleRetry = async () => {
      setRetrying(true)
      await refreshProfile()
      setRetrying(false)
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] px-4 py-12">
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <BrandLogo to="/" variant="light" />
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#0F172A]">
              Profile Not Found
            </h1>
            <p className="text-sm text-slate-600">
              Signed in as <span className="font-semibold">{user.email}</span>
            </p>
          </div>

          <AlertBanner
            variant="warning"
            message={
              profileError ||
              'No matching profile record exists in public.profiles for this account yet.'
            }
          />

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <Button
              type="button"
              variant="secondary"
              onClick={handleRetry}
              loading={retrying}
              className="flex-1"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry Check
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => signOut()}
              className="flex-1"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return <Outlet />
}
