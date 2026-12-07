import { Link } from 'react-router-dom'
import { BrandLogo } from '../common/BrandLogo'
import { PageContainer } from '../common/PageContainer'

/**
 * Site footer matching the Deep Navy institutional branding in the approved mockup.
 */
export function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#0F172A] text-slate-300">
      <PageContainer className="py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <BrandLogo to="/" variant="dark" />
            <p className="max-w-md text-sm leading-relaxed text-[#94A3B8]">
              Smart Campus Issue Intelligence — a centralized platform connecting
              students, campus administrators, and maintenance staff for organized,
              transparent issue reporting and resolution.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/"
                    className="text-[#94A3B8] transition-colors hover:text-white"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/#how-it-works"
                    className="text-[#94A3B8] transition-colors hover:text-white"
                  >
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link
                    to="/#features"
                    className="text-[#94A3B8] transition-colors hover:text-white"
                  >
                    Features
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Account Access
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/login"
                    className="text-[#94A3B8] transition-colors hover:text-white"
                  >
                    Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="text-[#94A3B8] transition-colors hover:text-white"
                  >
                    Student Registration
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#1E293B] pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p className="font-medium text-slate-300">
            CAMPORA — Building a Better Campus Together
          </p>
          <p>Report. Assign. Resolve.</p>
        </div>
      </PageContainer>
    </footer>
  )
}
