import {
  ClipboardList,
  FilePlus2,
  Home,
  LogOut,
  User,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import campusHeroImg from '../../assets/campus-modern-1.jpg'
import { useAuth } from '../../context/authContextObject'
import { BrandLogo } from '../common/BrandLogo'

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/student/dashboard',
    icon: Home,
  },
  {
    label: 'Submit Complaint',
    to: '/student/submit-complaint',
    icon: FilePlus2,
  },
  {
    label: 'My Complaints',
    to: '/student/complaints',
    icon: ClipboardList,
  },
  {
    label: 'Profile',
    to: '/student/profile',
    icon: User,
  },
]

/**
 * Dark navy vertical sidebar for Student Dashboard routes matching the approved mockup.
 */
export function StudentSidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const handleLogout = async () => {
    onClose?.()
    await signOut()
    navigate('/login', { replace: true })
  }

  const sidebarContent = (
    <div className="relative flex h-full w-64 flex-col justify-between overflow-hidden bg-[#0F172A] text-white">
      {/* Top Brand & Navigation */}
      <div className="relative z-10 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#1E293B] px-5 py-5">
          <BrandLogo to="/student/dashboard" variant="dark" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1E293B] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Student sidebar navigation" className="mt-5 space-y-1.5 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#0D9488] text-white shadow-xs'
                      : 'text-slate-300 hover:bg-[#1E293B] hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-[#1E293B] hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      {/* Bottom Campus Building Fade matching approved mockup sidebar */}
      <div className="relative mt-6 h-44 w-full shrink-0">
        <img
          src={campusHeroImg}
          alt="University campus building"
          className="h-full w-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#0F172A]/45 to-[#0F172A]/90"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 px-5 py-4 text-center text-[11px] leading-relaxed text-slate-300">
          <p className="font-semibold text-white">CAMPORA</p>
          <p className="text-[#94A3B8]">Building a Better Campus Together</p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden shrink-0 border-r border-[#1E293B] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/60"
            aria-hidden="true"
            onClick={onClose}
          />
          <aside className="relative z-10 h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  )
}
