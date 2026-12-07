import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { PublicAuthRoute } from '../components/auth/PublicAuthRoute'
import { AdminLayout } from '../layouts/AdminLayout'
import { StaffLayout } from '../layouts/StaffLayout'
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage'
import { AdminComplaintsPage } from '../pages/admin/AdminComplaintsPage'
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage'
import { AdminPendingReviewPage } from '../pages/admin/AdminPendingReviewPage'
import { AdminReportsPage } from '../pages/admin/AdminReportsPage'
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage'
import { AdminStaffPage } from '../pages/admin/AdminStaffPage'
import { AuthCallbackPage } from '../pages/auth/AuthCallbackPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import { LandingPage } from '../pages/public/LandingPage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { StaffAssignedComplaintsPage } from '../pages/staff/StaffAssignedComplaintsPage'
import { StaffCompletedPage } from '../pages/staff/StaffCompletedPage'
import { StaffInProgressPage } from '../pages/staff/StaffInProgressPage'
import { StaffOverviewPage } from '../pages/staff/StaffOverviewPage'
import { StaffProfilePage } from '../pages/staff/StaffProfilePage'
import { MyComplaintsPage } from '../pages/student/MyComplaintsPage'
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage'
import { StudentProfilePage } from '../pages/student/StudentProfilePage'
import { SubmitComplaintPage } from '../pages/student/SubmitComplaintPage'

/**
 * Application route table with role-protected Student, Admin, and Maintenance Staff portals.
 */
export function AppRoutes() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  )
}
