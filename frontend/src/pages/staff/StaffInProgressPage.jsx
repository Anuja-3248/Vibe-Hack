import { Wrench } from 'lucide-react'
import { StaffComplaintsTable } from '../../components/staff/StaffComplaintsTable'
import { useStaffSample } from '../../context/staffSampleContextObject'

/**
 * Focused queue of active In Progress maintenance tasks.
 */
export function StaffInProgressPage() {
  const { tasks } = useStaffSample()
  const activeCount = tasks.filter((t) => t.status === 'In Progress').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] uppercase">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            Active Field Work
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            In Progress Tasks ({activeCount})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Log ongoing repair notes or mark completed jobs as Resolved once
            verified.
          </p>
        </div>
      </div>

      <StaffComplaintsTable
        title="Active In Progress Repairs"
        fixedStatus="In Progress"
        pageSize={8}
      />
    </div>
  )
}
