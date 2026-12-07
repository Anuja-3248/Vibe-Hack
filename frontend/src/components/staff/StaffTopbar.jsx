import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  LogOut,
  Menu,
  Search,
  User,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getInitials, useAuth } from '../../context/authContextObject'
import { useStaffSample } from '../../context/staffSampleContextObject'
import { SAMPLE_STAFF_NOTIFICATIONS } from '../../data/staffSampleData'

/**
 * Top navigation bar for Maintenance Staff Dashboard routes.
 */
export function StaffTopbar({ pageTitle, onOpenMobileMenu }) {
  const { searchQuery, setSearchQuery, staffProfile } = useStaffSample()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const profileRef = useRef(null)
  const notifRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, user, signOut } = useAuth()

  const displayName =
    profile?.full_name || user?.email?.split('@')[0] || staffProfile.fullName
  const displayEmail = profile?.email || user?.email || staffProfile.email
  const displayDepartment = profile?.department || staffProfile.department
  const displayInitials = getInitials(displayName, displayEmail)

  const handleLogout = async () => {
    setProfileOpen(false)
    await signOut()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    if (
      location.pathname !== '/staff/complaints' &&
      location.pathname !== '/staff/in-progress' &&
      location.pathname !== '/staff/completed'
    ) {
      navigate('/staff/complaints')
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="hidden text-base font-bold text-[#0F172A] sm:block">
            {pageTitle}
          </h2>

          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assigned complaints or locations..."
              aria-label="Search assigned complaints"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </form>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              aria-label="Toggle staff notifications"
              aria-expanded={notificationsOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-slate-600 transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC2626] text-[10px] font-bold text-white">
                {SAMPLE_STAFF_NOTIFICATIONS.length}
              </span>
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-lg sm:w-80">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <p className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                    Task Alerts
                  </p>
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-[#0D9488]">
                    Sample Data
                  </span>
                </div>
                <ul className="mt-2 divide-y divide-[#E2E8F0]">
                  {SAMPLE_STAFF_NOTIFICATIONS.map((item) => (
                    <li key={item.id} className="py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0F172A]">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-slate-400">{item.time}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Staff Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setNotificationsOpen(false)
              }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 transition-colors hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                {displayInitials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-semibold text-[#0F172A]">
                  {displayName}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {displayDepartment}
                </span>
              </span>
              <ChevronDown
                className="hidden h-4 w-4 text-slate-400 sm:block"
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                <div className="border-b border-[#E2E8F0] px-3 py-2">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {displayEmail}
                  </p>
                </div>

                <div className="py-1">
                  <Link
                    to="/staff/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  >
                    <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    Profile
                  </Link>
                  <Link
                    to="/staff/complaints"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  >
                    <ClipboardList
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    My Assigned Complaints
                  </Link>
                  <Link
                    to="/staff/completed"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    Completed Tasks
                  </Link>
                </div>

                <div className="border-t border-[#E2E8F0] pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#DC2626] hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
