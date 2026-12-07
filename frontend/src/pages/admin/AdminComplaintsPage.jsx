import { AdminComplaintsTable } from '../../components/admin/AdminComplaintsTable'

/**
 * Full Admin All Complaints management view.
 */
export function AdminComplaintsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          All Campus Complaints
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search, filter, sort, and review every submitted campus complaint across
          all buildings and departments.
        </p>
      </div>

      <AdminComplaintsTable title="All Complaints" pageSize={6} />
    </div>
  )
}
