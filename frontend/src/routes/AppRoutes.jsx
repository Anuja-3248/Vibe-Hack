import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { PublicAuthRoute } from '../components/auth/PublicAuthRoute'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

const lazyNamed = (importer, exportName) =>
  lazy(() => importer().then((mod) => ({ default: mod[exportName] })))

const AdminLayout = lazyNamed(() => import('../layouts/AdminLayout'), 'AdminLayout')
const StaffLayout = lazyNamed(() => import('../layouts/StaffLayout'), 'StaffLayout')

const LandingPage = lazyNamed(() => import('../pages/public/LandingPage'), 'LandingPage')
const NotFoundPage = lazyNamed(() => import('../pages/public/NotFoundPage'), 'NotFoundPage')

const LoginPage = lazyNamed(() => import('../pages/auth/LoginPage'), 'LoginPage')
const RegisterPage = lazyNamed(() => import('../pages/auth/RegisterPage'), 'RegisterPage')
const ResetPasswordPage = lazyNamed(() => import('../pages/auth/ResetPasswordPage'), 'ResetPasswordPage')
const AuthCallbackPage = lazyNamed(() => import('../pages/auth/AuthCallbackPage'), 'AuthCallbackPage')

const StudentDashboardPage = lazyNamed(
  () => import('../pages/student/StudentDashboardPage'),
  'StudentDashboardPage',
)
const SubmitComplaintPage = lazyNamed(
  () => import('../pages/student/SubmitComplaintPage'),
  'SubmitComplaintPage',
)
const MyComplaintsPage = lazyNamed(
  () => import('../pages/student/MyComplaintsPage'),
  'MyComplaintsPage',
)
const StudentProfilePage = lazyNamed(
  () => import('../pages/student/StudentProfilePage'),
  'StudentProfilePage',
)

const AdminOverviewPage = lazyNamed(
  () => import('../pages/admin/AdminOverviewPage'),
  'AdminOverviewPage',
)
const AdminComplaintsPage = lazyNamed(
  () => import('../pages/admin/AdminComplaintsPage'),
  'AdminComplaintsPage',
)
const AdminPendingReviewPage = lazyNamed(
  () => import('../pages/admin/AdminPendingReviewPage'),
  'AdminPendingReviewPage',
)
const AdminStaffPage = lazyNamed(() => import('../pages/admin/AdminStaffPage'), 'AdminStaffPage')
const AdminAnalyticsPage = lazyNamed(
  () => import('../pages/admin/AdminAnalyticsPage'),
  'AdminAnalyticsPage',
)
const AdminReportsPage = lazyNamed(() => import('../pages/admin/AdminReportsPage'), 'AdminReportsPage')
const AdminSettingsPage = lazyNamed(
  () => import('../pages/admin/AdminSettingsPage'),
  'AdminSettingsPage',
)

const StaffOverviewPage = lazyNamed(() => import('../pages/staff/StaffOverviewPage'), 'StaffOverviewPage')
const StaffAssignedComplaintsPage = lazyNamed(
  () => import('../pages/staff/StaffAssignedComplaintsPage'),
  'StaffAssignedComplaintsPage',
)
const StaffInProgressPage = lazyNamed(
  () => import('../pages/staff/StaffInProgressPage'),
  'StaffInProgressPage',
)
const StaffCompletedPage = lazyNamed(
  () => import('../pages/staff/StaffCompletedPage'),
  'StaffCompletedPage',
)
const StaffProfilePage = lazyNamed(() => import('../pages/staff/StaffProfilePage'), 'StaffProfilePage')

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
      <LoadingSpinner size="lg" label="Loading CAMPORA workspace..." />
    </div>
  )
}

/**
 * Application route table with route-level code splitting and role-protected portals.
 */
export function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/auth/confirm" element={<AuthCallbackPage />} />

          {/* Auth Routes (redirect authenticated users to their role dashboard) */}
          <Route element={<PublicAuthRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Student Dashboard Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/student/submit-complaint" element={<SubmitComplaintPage />} />
            <Route path="/student/complaints" element={<MyComplaintsPage />} />
            <Route path="/student/profile" element={<StudentProfilePage />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminOverviewPage />} />
              <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
              <Route path="/admin/pending" element={<AdminPendingReviewPage />} />
              <Route path="/admin/staff" element={<AdminStaffPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
              <Route path="/admin/settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>

          {/* Maintenance Staff Dashboard Routes */}
          <Route element={<ProtectedRoute allowedRoles={['maintenance']} />}>
            <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
            <Route element={<StaffLayout />}>
              <Route path="/staff/dashboard" element={<StaffOverviewPage />} />
              <Route path="/staff/complaints" element={<StaffAssignedComplaintsPage />} />
              <Route path="/staff/in-progress" element={<StaffInProgressPage />} />
              <Route path="/staff/completed" element={<StaffCompletedPage />} />
              <Route path="/staff/profile" element={<StaffProfilePage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
