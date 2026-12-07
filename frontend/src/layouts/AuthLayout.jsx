import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import campusHeroImg from '../assets/campus-modern-1.jpg'
import { BrandLogo } from '../components/common/BrandLogo'
import { PageContainer } from '../components/common/PageContainer'

const AUTH_HIGHLIGHTS = [
  'Submit issues with building, room, and photo context',
  'AI-assisted priority and department recommendations',
  'Role-scoped dashboards for Students, Admins, and Staff',
]

/**
 * Split-panel authentication shell matching CAMPORA's navy + sunlit campus visual style.
 */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <header className="border-b border-[#1E293B] bg-[#0F172A]">
        <PageContainer>
          <div className="flex h-16 items-center justify-between">
            <BrandLogo to="/" variant="dark" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#1E293B] px-3.5 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </PageContainer>
      </header>

      <main className="flex flex-1 items-center py-10 sm:py-14">
        <PageContainer>
          <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_10px_30px_-5px_rgba(15,23,42,0.08)] lg:grid-cols-12">
            {/* Left Deep Navy Panel with bottom-blended campus photo (inspired by mockup sidebar) */}
            <aside className="relative flex flex-col justify-between overflow-hidden bg-[#0F172A] text-white lg:col-span-5">
              <div className="relative z-10 space-y-5 p-6 sm:p-8">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1E293B]/90 px-3 py-1 text-xs font-medium text-slate-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                  Campus Issue Portal
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Structured campus issue tracking
                  </h2>
                  <p className="text-sm leading-relaxed text-[#94A3B8]">
                    Sign in or register as a student to report facility problems and
                    track every update until resolution.
                  </p>
                </div>

                <ul className="space-y-2.5 pt-1 text-sm text-slate-200">
                  {AUTH_HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom campus photo blended seamlessly into Deep Navy */}
              <div className="relative mt-2 h-44 w-full sm:h-48">
                <img
                  src={campusHeroImg}
                  alt="Modern university campus grounds and academic building"
                  className="h-full w-full object-cover object-center opacity-85"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#0F172A]/45 to-[#0F172A]/85"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 px-6 py-4 text-xs font-medium text-slate-300 sm:px-8">
                  CAMPORA — Building a Better Campus Together
                </div>
              </div>
            </aside>

            {/* Right Form Card Panel */}
            <div className="flex flex-col justify-center bg-white p-6 sm:p-10 lg:col-span-7">
              <div className="mx-auto w-full max-w-md">
                <div className="mb-6 space-y-1.5">
                  <p className="text-xs font-semibold tracking-wider text-[#0D9488] uppercase">
                    CAMPORA Account
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-sm leading-relaxed text-slate-600">{subtitle}</p>
                  )}
                </div>
                {children}
              </div>
            </div>
          </div>
        </PageContainer>
      </main>
    </div>
  )
}
