import { BarChart3, Building2, Gauge, Layers } from 'lucide-react'
import { ComplaintDonutChart } from '../../components/student/ComplaintDonutChart'
import { Tilt } from '../../components/ui/Tilt'
import { useAdminSample } from '../../context/adminSampleContextObject'
import {
  ADMIN_CATEGORIES,
  ADMIN_PRIORITIES,
} from '../../data/adminSampleData'

/**
 * Admin Analytics page with category, priority, status, and building distribution charts.
 */
export function AdminAnalyticsPage() {
  const { complaints } = useAdminSample()
  const total = complaints.length || 1

  const statusSegments = [
    {
      label: 'Pending',
      count: complaints.filter((c) => c.status === 'Submitted').length,
      color: '#F59E0B',
    },
    {
      label: 'Assigned',
      count: complaints.filter((c) => c.status === 'Assigned').length,
      color: '#6366F1',
    },
    {
      label: 'In Progress',
      count: complaints.filter((c) => c.status === 'In Progress').length,
      color: '#8B5CF6',
    },
    {
      label: 'Resolved',
      count: complaints.filter((c) => c.status === 'Resolved').length,
      color: '#10B981',
    },
  ]

  const categoryCounts = ADMIN_CATEGORIES.map((category) => ({
    label: category,
    count: complaints.filter((c) => c.category === category).length,
  })).filter((item) => item.count > 0)

  const priorityColors = {
    Critical: 'bg-rose-600',
    Urgent: 'bg-rose-500',
    High: 'bg-[#DC2626]',
    Medium: 'bg-[#F59E0B]',
    Low: 'bg-[#10B981]',
  }

  const priorityCounts = ADMIN_PRIORITIES.map((priority) => ({
    label: priority,
    count: complaints.filter((c) => c.priority === priority).length,
    barClass: priorityColors[priority] || 'bg-[#0D9488]',
  }))

  const buildingMap = complaints.reduce((acc, c) => {
    acc[c.building] = (acc[c.building] || 0) + 1
    return acc
  }, {})
  const buildingCounts = Object.entries(buildingMap)
    .map(([building, count]) => ({ building, count }))
    .sort((a, b) => b.count - a.count)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Campus Maintenance Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Visual breakdown of campus complaints by status, category, priority,
          and building from live database records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Tilt rotationFactor={3.5} className="lg:col-span-5">
          <ComplaintDonutChart segments={statusSegments} />
        </Tilt>

        <Tilt
          rotationFactor={3.5}
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md lg:col-span-7"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
                <Layers className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              </span>
              <h2 className="text-base font-bold text-[#0F172A]">
                Category Distribution
              </h2>
            </div>
            <span className="text-xs text-slate-400">Live Data</span>
          </div>

          <div className="space-y-4">
            {categoryCounts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No complaints logged yet to compute category distribution.
              </p>
            ) : (
              categoryCounts.map((item) => {
                const pct = Math.round((item.count / total) * 100)
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">
                        {item.label}
                      </span>
                      <span className="text-slate-600">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0D9488]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Tilt>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Tilt
          rotationFactor={3.5}
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md lg:col-span-6"
        >
          <div className="mb-5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Gauge className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              Priority Breakdown
            </h2>
          </div>

          <div className="space-y-4">
            {priorityCounts.map((item) => {
              const pct = Math.round((item.count / total) * 100)
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {item.label}
                    </span>
                    <span className="text-slate-600">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Tilt>

        <Tilt
          rotationFactor={3.5}
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md lg:col-span-6"
        >
          <div className="mb-5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Building2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              Issues by Campus Building
            </h2>
          </div>

          <div className="space-y-3">
            {buildingCounts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No building records logged yet.
              </p>
            ) : (
              buildingCounts.map((item) => (
                <div
                  key={item.building}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[#0F172A]">
                    <BarChart3
                      className="h-4 w-4 text-[#0D9488]"
                      aria-hidden="true"
                    />
                    {item.building}
                  </span>
                  <span className="rounded-full bg-[#0F172A] px-2.5 py-0.5 text-xs font-bold text-white">
                    {item.count}
                  </span>
                </div>
              ))
            )}
          </div>
        </Tilt>
      </div>
    </div>
  )
}
