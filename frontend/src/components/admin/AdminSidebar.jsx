import {
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAdminSample } from '../../context/adminSampleContextObject'
import { useAuth } from '../../context/authContextObject'
import { BrandLogo } from '../common/BrandLogo'

/**
 * Executive dark slate command-center sidebar for Admin Dashboard routes.
 */
export function AdminSidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const { complaints } = useAdminSample()

  const pendingCount = complaints.filter((c) => c.status === 'Submitted').length

  const operationsItems = [
    { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'All Complaints', to: '/admin/complaints', icon: ClipboardList },
    {
      label: 'Pending Review',
      to: '/admin/pending',
      icon: ClipboardCheck,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { label: 'Staff Management', to: '/admin/staff', icon: Users },
  ]

  const intelligenceItems = [
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Reports', to: '/admin/reports', icon: FileBarChart2 },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ]

  const handleLogout = async () => {
    onClose?.()
    await signOut()
    navigate('/login', { replace: true })
  }

  const renderLink = (item) => {
    const Icon = item.icon
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onClose}
        className={({ isActive }) =>
          `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
            isActive
              ? 'bg-[#0D9488] text-white shadow-xs'
              : 'text-slate-300 hover:bg-[#162235] hover:text-white'
          }`
        }
      >
        <span className="flex items-center gap-3">
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{item.label}</span>
        </span>
        {item.badge !== undefined && item.badge !== null && (
          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
            {item.badge}
          </span>
        )}
      </NavLink>
    )
  }

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col justify-between bg-[#091322] text-white">
      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
          <BrandLogo to="/admin/dashboard" variant="dark" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin sidebar navigation" className="mt-5 space-y-6 px-3">
          <div>
            <p className="px-3.5 pb-2 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              Operations
            </p>
            <div className="space-y-1">{operationsItems.map(renderLink)}</div>
          </div>

          <div>
            <p className="px-3.5 pb-2 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              Intelligence
            </p>
            <div className="space-y-1">{intelligenceItems.map(renderLink)}</div>
          </div>
        </nav>
      </div>

      <div className="border-t border-slate-800 p-3">
        <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0F1E33] px-3 py-2.5">
          <Shield className="h-4 w-4 shrink-0 text-[#14B8A6]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">Command Access</p>
            <p className="truncate text-[11px] text-slate-400">
              Admin Triage &amp; Analytics
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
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
            className="fixed inset-0 bg-[#091322]/70"
            aria-hidden="true"
            onClick={onClose}
          />
          <aside className="relative z-10 h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  )
}
