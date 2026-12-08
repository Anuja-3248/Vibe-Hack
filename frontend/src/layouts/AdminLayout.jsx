import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AdminComplaintDetailDrawer } from '../components/admin/AdminComplaintDetailDrawer'
import { SkipLink } from '../components/common/SkipLink'
import { AdminSidebar } from '../components/admin/AdminSidebar'
import { AdminTopbar } from '../components/admin/AdminTopbar'
import { AdminSampleProvider } from '../context/AdminSampleContext'

const ROUTE_TITLES = {
  '/admin/dashboard': 'Overview',
  '/admin/complaints': 'All Complaints',
  '/admin/pending': 'Pending Review',
  '/admin/staff': 'Staff Management',
  '/admin/analytics': 'Analytics',
  '/admin/reports': 'Reports',
  '/admin/settings': 'Settings',
}

/**
 * Shared responsive shell for Admin Dashboard routes (light #F8FAFC canvas + navy sidebar).
 */
export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Admin Dashboard'

  return (
    <AdminSampleProvider>
      <div className="flex min-h-screen bg-[#EDF2F7] text-[#0F172A]">
        <SkipLink />
        <AdminSidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopbar
            pageTitle={pageTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>

        <AdminComplaintDetailDrawer />
      </div>
    </AdminSampleProvider>
  )
}
