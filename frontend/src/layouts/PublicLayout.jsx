import { SkipLink } from '../components/common/SkipLink'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'

/**
 * Standard layout for public pages with top Navbar and Footer.
 */
export function PublicLayout({ children, heroOverlayNavbar = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9] text-[#0F172A]">
      <SkipLink />
      <Navbar overHero={heroOverlayNavbar} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  )
}
