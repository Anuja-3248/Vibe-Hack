import {
  CheckCircle2,
  ClipboardList,
  HardHat,
  LayoutDashboard,
  LogOut,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContextObject'
import { useStaffSample } from '../../context/staffSampleContextObject'
import { BrandLogo } from '../common/BrandLogo'

/**
 * Action-oriented Field Operations sidebar for Maintenance Staff routes.
 */
export function StaffSidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()
  const { tasks, staffProfile } = useStaffSample()
  const staffDepartment = profile?.department || staffProfile.department

  const activeCount = tasks.filter((t) => t.status !== 'Resolved').length
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length

  const navItems = [
    { label: 'Overview', to: '/staff/dashboard', icon: LayoutDashboard },
    {
      label: 'My Assigned Complaints',
      to: '/staff/complaints',
      icon: ClipboardList,
      badge: activeCount > 0 ? activeCount : null,
    },
    {
      label: 'In Progress',
      to: '/staff/in-progress',
      icon: Wrench,
      badge: inProgressCount > 0 ? inProgressCount : null,
    },
    { label: 'Completed Tasks', to: '/staff/completed', icon: CheckCircle2 },
    { label: 'Profile', to: '/staff/profile', icon: User },
  ]

  const handleLogout = async () => {
    onClose?.()
    await signOut()
    navigate('/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col justify-between bg-[#111827] text-white">
      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
          <BrandLogo to="/staff/dashboard" variant="dark" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mx-3 mt-4 flex items-center gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5">
          <HardHat className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Field Operations
            </p>
            <p className="truncate text-[11px] text-slate-300">
              {staffDepartment}
            </p>
          </div>
        </div>

        <nav aria-label="Staff sidebar navigation" className="mt-5 space-y-1.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#0D9488] text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge !== null && (
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-3">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-800/80 px-3.5 py-2.5 text-xs">
          <span className="text-slate-400">Duty Status</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {staffProfile.availability}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111827]/70"
            aria-hidden="true"
            onClick={onClose}
          />
          <aside className="relative z-10 h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  )
}
