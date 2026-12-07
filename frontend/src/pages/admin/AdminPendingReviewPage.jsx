import { ClipboardCheck, Sparkles } from 'lucide-react'
import { AdminComplaintsTable } from '../../components/admin/AdminComplaintsTable'
import { useAdminSample } from '../../context/adminSampleContextObject'

/**
 * Focused queue of Submitted complaints awaiting Admin triage & staff assignment.
 */
export function AdminPendingReviewPage() {
  const { complaints } = useAdminSample()
  const pendingCount = complaints.filter((c) => c.status === 'Submitted').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] uppercase">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Triage Queue
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Pending Review ({pendingCount})
          </h1>
          <p className="text-sm text-slate-600">
            Open each complaint to inspect advisory AI recommendations, confirm
            priority, and assign maintenance staff.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-2.5 text-xs font-medium text-[#0F172A]">
          <Sparkles className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          AI recommendations require admin confirmation
        </div>
      </div>

      <AdminComplaintsTable
        title="Submitted — Awaiting Assignment"
        fixedStatus="Submitted"
        pageSize={8}
      />
    </div>
  )
}
