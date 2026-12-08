import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SkipLink } from '../components/common/SkipLink'
import { StudentSidebar } from '../components/student/StudentSidebar'
import { StudentTopbar } from '../components/student/StudentTopbar'

/**
 * Shared responsive dashboard shell (dark navy sidebar + topbar + light content canvas).
 */
export function DashboardLayout({
  children,
  searchQuery: controlledSearch,
  onSearchChange: controlledOnSearchChange,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [internalSearch, setInternalSearch] = useState('')
  const navigate = useNavigate()

  const isControlled = controlledSearch !== undefined && controlledOnSearchChange
  const searchValue = isControlled ? controlledSearch : internalSearch
  const handleSearchChange = isControlled
    ? controlledOnSearchChange
    : setInternalSearch

  const handleSearchSubmit = (query) => {
    const trimmed = query.trim()
    if (!isControlled) {
      navigate(
        trimmed
          ? `/student/complaints?q=${encodeURIComponent(trimmed)}`
          : '/student/complaints',
      )
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F0F7FA] text-[#0F172A]">
      <SkipLink />
      <StudentSidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <StudentTopbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={searchValue}
          onSearchChange={handleSearchChange}
          onSearchSubmit={handleSearchSubmit}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
