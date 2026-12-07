import { Download, FileBarChart2, Printer } from 'lucide-react'
import { useState } from 'react'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useAdminSample } from '../../context/adminSampleContextObject'

/**
 * Admin Reports page with printable summary and sample CSV export.
 */
export function AdminReportsPage() {
  const { complaints } = useAdminSample()
  const [exportNotice, setExportNotice] = useState('')

  const handleDownloadSampleCsv = () => {
    const header = [
      'Complaint ID',
      'Student',
      'Title',
      'Category',
      'Building',
      'Room',
      'Priority',
      'Status',
      'Assigned Staff',
      'Submitted Date',
    ]

    const escapeCsv = (val) => `"${String(val || '').replace(/"/g, '""')}"`

    const rows = complaints.map((c) =>
      [
        c.displayId || c.id,
        c.student.name,
        c.title,
        c.category,
        c.building,
        c.roomNumber,
        c.priority,
        c.status,
        c.assignedStaffName || 'Unassigned',
        c.submittedDate,
      ]
        .map(escapeCsv)
        .join(','),
    )

    const csv = [header.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'campora-complaints-report.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setExportNotice(
      `Exported ${complaints.length} live complaint records to CSV.`,
    )
  }

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length
  const resolutionRate =
    complaints.length > 0
      ? Math.round((resolvedCount / complaints.length) * 100)
      : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Campus Maintenance Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review summary operational metrics and export live complaint logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Summary
          </Button>
          <Button onClick={handleDownloadSampleCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
      </div>

      {exportNotice && (
        <AlertBanner
          variant="success"
          title="Report Exported"
          message={exportNotice}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Total Logged
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0F172A]">
            {complaints.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Resolved Complaints
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0D9488]">
            {resolvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Resolution Rate
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0F172A]">
            {resolutionRate}%
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center gap-2">
          <FileBarChart2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#0F172A]">
            Complaint Summary Ledger ({complaints.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3 pl-3">ID</th>
                <th className="py-2.5 pr-3">Title</th>
                <th className="py-2.5 pr-3">Building</th>
                <th className="py-2.5 pr-3">Department</th>
                <th className="py-2.5 pr-3">Assigned Staff</th>
                <th className="py-2.5 pr-3">Priority</th>
                <th className="py-2.5 pr-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {complaints.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-3 pl-3 text-xs font-bold text-[#0F172A]">
                    {item.displayId || item.id}
                  </td>
                  <td className="py-3 pr-3 font-medium text-[#0F172A]">
                    {item.title}
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600">
                    {item.building}
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600">
                    {item.department}
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600">
                    {item.assignedStaffName || 'Unassigned'}
                  </td>
                  <td className="py-3 pr-3">
                    <StatusBadge label={item.priority} />
                  </td>
                  <td className="py-3 pr-3">
                    <StatusBadge label={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
