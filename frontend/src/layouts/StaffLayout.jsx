import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { SkipLink } from '../components/common/SkipLink'
import { StaffComplaintDetailDrawer } from '../components/staff/StaffComplaintDetailDrawer'
import { StaffSidebar } from '../components/staff/StaffSidebar'
import { StaffTopbar } from '../components/staff/StaffTopbar'
import { StaffSampleProvider } from '../context/StaffSampleContext'

const ROUTE_TITLES = {
  '/staff/dashboard': 'Overview',
  '/staff/complaints': 'My Assigned Complaints',
  '/staff/in-progress': 'In Progress',
  '/staff/completed': 'Completed Tasks',
  '/staff/profile': 'Profile',
}

/**
 * Shared responsive shell for Maintenance Staff Dashboard routes.
 */
export function StaffLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Maintenance Staff Portal'

  return (
    <StaffSampleProvider>
      <div className="flex min-h-screen bg-[#F4F6F9] text-[#0F172A]">
        <SkipLink />
        <StaffSidebar
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <StaffTopbar
            pageTitle={pageTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>

        <StaffComplaintDetailDrawer />
      </div>
    </StaffSampleProvider>
  )
}
