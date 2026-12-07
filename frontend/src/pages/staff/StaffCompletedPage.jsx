import { CheckCircle2, Eye, History } from 'lucide-react'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useStaffSample } from '../../context/staffSampleContextObject'

/**
 * Dedicated Work History / Completed Tasks page for Maintenance Staff.
 */
export function StaffCompletedPage() {
  const { tasks, searchQuery, openTaskDetail } = useStaffSample()

  const q = searchQuery.trim().toLowerCase()
  const completedTasks = tasks.filter((item) => {
    if (item.status !== 'Resolved') return false
    if (!q) return true
    return (
      item.id.toLowerCase().includes(q) ||
      item.displayId.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.building.toLowerCase().includes(q) ||
      item.roomNumber.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] uppercase">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Work History
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            Completed Tasks ({completedTasks.length})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review previously completed repairs, locations, completion dates,
            and resolution logs.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Completed Repairs Ledger
            </h2>
          </div>
          <span className="text-xs text-slate-400">Live Assignment Records</span>
        </div>

        {completedTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-10 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">
              No completed tasks match your search
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Clear the search bar or mark an assigned task as Resolved to see it here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-3 pl-3">Complaint ID</th>
                  <th className="py-3 pr-3">Issue Title</th>
                  <th className="py-3 pr-3">Location</th>
                  <th className="py-3 pr-3">Completion Date</th>
                  <th className="py-3 pr-3">Final Status</th>
                  <th className="py-3 pr-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {completedTasks.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-3 pl-3 text-xs font-bold text-[#0F172A]">
                      {item.displayId}
                    </td>
                    <td className="py-3.5 pr-3 font-medium text-[#0F172A]">
                      {item.title}
                    </td>
                    <td className="py-3.5 pr-3 text-xs text-slate-600">
                      {item.building} · {item.roomNumber}
                    </td>
                    <td className="py-3.5 pr-3 text-xs text-slate-500">
                      {item.completionDate || item.assignedDate}
                    </td>
                    <td className="py-3.5 pr-3">
                      <StatusBadge label={item.status} />
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <button
                        type="button"
                        onClick={() => openTaskDetail(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View Log
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
