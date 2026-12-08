import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getDashboardPathForRole, useAuth } from '../../context/authContextObject'
import { BrandLogo } from '../common/BrandLogo'
import { PageContainer } from '../common/PageContainer'

/**
 * Primary top navigation bar with Deep Navy styling, distinct CTA buttons, and mobile drawer.
 */
export function Navbar({ overHero = false }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false,
  )
  const location = useLocation()
  const navigate = useNavigate()
  const { user, role, signOut } = useAuth()

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const handleScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const dashboardPath = role ? getDashboardPathForRole(role) : null

  const handleLogout = async () => {
    setMobileOpen(false)
    await signOut()
    navigate('/login', { replace: true })
  }

  const handleSectionClick = (sectionId) => {
    setMobileOpen(false)
    if (location.pathname === '/') {
      const target = document.getElementById(sectionId)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  const navLinkClass = (isActive) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-[#0D9488]/25 text-white ring-1 ring-[#2DD4BF]/50 shadow-2xs'
        : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
    }`

  const headerSurface = overHero
    ? scrolled || mobileOpen
      ? 'border-b border-white/10 bg-[#081220]/90 backdrop-blur-md shadow-sm'
      : 'border-b border-transparent bg-gradient-to-b from-[#07111F]/80 via-[#07111F]/35 to-transparent'
    : 'border-b border-[#1E293B] bg-[#0F172A]'

  return (
    <header className={`sticky top-0 z-40 transition-all duration-200 ${headerSurface}`}>
      <PageContainer>
        <div className="flex h-[72px] items-center justify-between gap-6">
          <BrandLogo to="/" variant="dark" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-white/12 bg-[#0F172A]/45 p-1 backdrop-blur-md md:flex"
          >
            <Link to="/" className={navLinkClass(location.pathname === '/' && !location.hash)}>
              Home
            </Link>
            <Link
              to="/#how-it-works"
              onClick={() => handleSectionClick('how-it-works')}
              className={navLinkClass(location.hash === '#how-it-works')}
            >
              How It Works
            </Link>
            <Link
              to="/#features"
              onClick={() => handleSectionClick('features')}
              className={navLinkClass(location.hash === '#features')}
            >
              Features
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 md:flex">
            {user && dashboardPath ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2 text-sm font-semibold text-white shadow-md shadow-[#0D9488]/25 transition-all duration-150 hover:bg-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur-md transition-all duration-150 hover:border-white/40 hover:bg-white/18"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`rounded-full border px-5 py-2 text-sm font-medium backdrop-blur-md transition-all duration-150 ${
                    location.pathname === '/login'
                      ? 'border-white/45 bg-white/18 text-white'
                      : 'border-white/20 bg-white/10 text-white hover:border-white/40 hover:bg-white/18'
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2 text-sm font-semibold text-white shadow-md shadow-[#0D9488]/25 transition-all duration-150 hover:bg-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
                >
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-[#1E293B] p-2 text-slate-300 transition-colors hover:bg-[#1E293B] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#1E293B] py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-[#1E293B] hover:text-white"
              >
                Home
              </Link>
              <Link
                to="/#how-it-works"
                onClick={() => handleSectionClick('how-it-works')}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-[#1E293B] hover:text-white"
              >
                How It Works
              </Link>
              <Link
                to="/#features"
                onClick={() => handleSectionClick('features')}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-[#1E293B] hover:text-white"
              >
                Features
              </Link>
              <div className="mt-3 flex flex-col gap-2 border-t border-[#1E293B] pt-3">
                {user && dashboardPath ? (
                  <>
                    <Link
                      to={dashboardPath}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E]"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#1E293B] px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-slate-700 bg-[#1E293B] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-slate-800"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F766E]"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </PageContainer>
    </header>
  )
}
