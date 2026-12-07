import { StaffComplaintsTable } from '../../components/staff/StaffComplaintsTable'

/**
 * Full list of complaints assigned to the current Maintenance Staff member.
 */
export function StaffAssignedComplaintsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          My Assigned Complaints
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect complaints assigned to you by campus administration, add work
          notes, and update repair status.
        </p>
      </div>

      <StaffComplaintsTable title="Assigned Complaints Queue" pageSize={6} />
    </div>
  )
}
