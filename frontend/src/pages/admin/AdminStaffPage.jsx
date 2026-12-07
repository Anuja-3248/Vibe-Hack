import { CheckCircle2, Users } from 'lucide-react'
import { useState } from 'react'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useAdminSample } from '../../context/adminSampleContextObject'
import { ADMIN_DEPARTMENTS } from '../../data/adminSampleData'

/**
 * Admin Maintenance Staff directory backed by live `public.profiles` (`role = 'maintenance'`).
 */
export function AdminStaffPage() {
  const { complaints, staffList, loading, openComplaintDetail } = useAdminSample()
  const [departmentFilter, setDepartmentFilter] = useState('All')

  const filteredStaff =
    departmentFilter === 'All'
      ? staffList
      : staffList.filter((s) => s.department === departmentFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Maintenance Staff Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor registered maintenance staff accounts and current complaint workload.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <select
            aria-label="Filter staff by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] shadow-xs focus:border-[#0D9488] focus:outline-none"
          >
            <option value="All">All Departments ({staffList.length})</option>
            {ADMIN_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white py-14 text-center">
          <LoadingSpinner label="Loading maintenance staff profiles..." />
        </div>
      ) : filteredStaff.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No maintenance staff profiles found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Provision maintenance users in Supabase (`role = maintenance`) or switch the department filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredStaff.map((staff) => {
            const assignedComplaints = complaints.filter(
              (c) => c.assignedStaffId === staff.id,
            )
            const activeComplaints = assignedComplaints.filter(
              (c) => c.status !== 'Resolved',
            )
            const resolvedCount = assignedComplaints.filter(
              (c) => c.status === 'Resolved',
            ).length
            const loadPercent = Math.min(
              100,
              Math.round((activeComplaints.length / staff.maxCapacity) * 100),
            )

          return (
            <div
              key={staff.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-sm font-bold text-white">
                      {staff.initials}
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {staff.name}
                      </h2>
                      <p className="text-xs font-medium text-[#0D9488]">
                        {staff.department}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Maintenance
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Current Workload
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      {activeComplaints.length} / {staff.maxCapacity} active
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: `${loadPercent}%` }}
                    />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-[#10B981]"
                      aria-hidden="true"
                    />
                    {resolvedCount} resolved
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Assigned Tasks ({assignedComplaints.length})
                  </p>
                  {assignedComplaints.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">
                      No complaints currently assigned.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {assignedComplaints.map((c) => (
                        <li key={c.id}>
                          <button
                            type="button"
                            onClick={() => openComplaintDetail(c.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#0D9488]"
                          >
                            <span className="truncate font-medium text-[#0F172A]">
                              <span className="font-bold text-[#0D9488]">
                                {c.displayId || c.id}
                              </span>{' '}
                              · {c.title}
                            </span>
                            <StatusBadge label={c.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[11px] text-slate-400">
                <span>ID: {String(staff.id).slice(0, 8)}…</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  Maintenance Team
                </span>
              </div>
            </div>
          )
        })}
        </div>
      )}
    </div>
  )
}
