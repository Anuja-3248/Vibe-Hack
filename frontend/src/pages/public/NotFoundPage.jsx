import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '../../components/common/PageContainer'
import { PublicLayout } from '../../layouts/PublicLayout'

/**
 * Clean 404 Not Found page for unknown routes.
 */
export function NotFoundPage() {
  return (
    <PublicLayout>
      <PageContainer className="flex min-h-[65vh] items-center justify-center py-16">
        <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
            <FileQuestion className="h-6 w-6 text-[#0D9488]" aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs font-semibold tracking-wider text-[#0D9488] uppercase">
            Error 404
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Page not found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            The page you requested does not exist or has been moved. Return to the
            CAMPORA home page or sign in to continue.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F766E]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </PageContainer>
    </PublicLayout>
  )
}
