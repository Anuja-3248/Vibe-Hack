import { LogOut, RefreshCw, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getDashboardPathForRole, useAuth } from '../../context/authContextObject'
import { AlertBanner } from '../common/AlertBanner'
import { BrandLogo } from '../common/BrandLogo'
import { Button } from '../common/Button'
import { LoadingSpinner } from '../common/LoadingSpinner'

/**
 * Protects role-scoped routes using verified Supabase session + profiles.role.
 */
export function ProtectedRoute({ allowedRoles = [] }) {
  const {
    session,
    user,
    profile,
    role,
    loading,
    profileError,
    refreshProfile,
    signOut,
  } = useAuth()
  const location = useLocation()
  const [retrying, setRetrying] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mb-5 flex justify-center">
            <BrandLogo to="/" variant="light" />
          </div>
          <LoadingSpinner label="Verifying your CAMPORA session..." size="md" />
        </div>
      </div>
    )
  }

  if (!session || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (profileError || !profile || !role) {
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
              Profile Setup Required
            </h1>
            <p className="text-sm text-slate-600">
              Signed in as <span className="font-semibold">{user.email}</span>
            </p>
          </div>

          <AlertBanner
            variant="warning"
            message={
              profileError ||
              'Your campus profile could not be loaded. Access to role dashboards requires an active profile record.'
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

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPathForRole(role)} replace />
  }

  return <Outlet />
}
