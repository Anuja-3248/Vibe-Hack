import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useStaffSample } from '../../context/staffSampleContextObject'
import { AlertBanner } from '../common/AlertBanner'
import { LoadingSpinner } from '../common/LoadingSpinner'
import { StatusBadge } from '../common/StatusBadge'

const PRIORITY_WEIGHT = {
  Critical: 5,
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
}

const PRIORITY_COLORS = {
  Critical: 'text-rose-700 font-bold',
  Urgent: 'text-rose-600 font-bold',
  High: 'text-[#DC2626] font-semibold',
  Medium: 'text-[#D97706] font-semibold',
  Low: 'text-[#16A34A] font-semibold',
}

const STATUS_OPTIONS = ['All', 'Assigned', 'In Progress', 'Resolved']
const PRIORITY_OPTIONS = ['All', 'Urgent', 'Critical', 'High', 'Medium', 'Low']

/**
 * Assigned complaints table for Maintenance Staff backed by live Supabase assignments.
 */
export function StaffComplaintsTable({
  title = 'My Assigned Complaints',
  fixedStatus = null,
  pageSize = 6,
}) {
  const {
    tasks,
    loading,
    error,
    refreshTasks,
    searchQuery,
    setSearchQuery,
    openTaskDetail,
  } = useStaffSample()

  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortField, setSortField] = useState('assignedDate')
  const [sortDirection, setSortDirection] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)

  const effectiveStatus = fixedStatus || statusFilter

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = tasks.filter((item) => {
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.displayId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.building.toLowerCase().includes(q) ||
        item.roomNumber.toLowerCase().includes(q)

      const matchesStatus =
        effectiveStatus === 'All' || item.status === effectiveStatus
      const matchesPriority =
        priorityFilter === 'All' || item.priority === priorityFilter

      return matchesSearch && matchesStatus && matchesPriority
    })

    return [...filtered].sort((a, b) => {
      let compare
      if (sortField === 'priority') {
        compare =
          (PRIORITY_WEIGHT[a.priority] || 0) -
          (PRIORITY_WEIGHT[b.priority] || 0)
      } else if (sortField === 'status') {
        compare = a.status.localeCompare(b.status)
      } else if (sortField === 'assignedDate') {
        compare =
          new Date(a.assignedAt || 0).getTime() -
          new Date(b.assignedAt || 0).getTime()
      } else {
        compare = a.displayId.localeCompare(b.displayId)
      }
      return sortDirection === 'asc' ? compare : -compare
    })
  }, [tasks, searchQuery, effectiveStatus, priorityFilter, sortField, sortDirection])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedRows = filteredAndSorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  )

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setSearchQuery('')
    if (!fixedStatus) setStatusFilter('All')
    setPriorityFilter('All')
    setCurrentPage(1)
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
            <ClipboardList className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              {title} ({filteredAndSorted.length})
            </h2>
            <p className="text-xs text-slate-500">
              Live assignments scoped to your staff profile
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={refreshTasks}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search ID, title, or building..."
            aria-label="Filter assigned complaints"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
          />
        </div>

        {!fixedStatus && (
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Statuses' : status}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value)
            setCurrentPage(1)
          }}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
        >
          <option value="All">All Priorities</option>
          {PRIORITY_OPTIONS.filter((p) => p !== 'All').map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {error ? (
        <div className="mt-5">
          <AlertBanner variant="error" message={error} />
        </div>
      ) : loading ? (
        <div className="py-14 text-center">
          <LoadingSpinner label="Loading assigned complaints..." />
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No complaints assigned to you yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Complaints assigned to your profile by campus administration will appear here automatically.
          </p>
        </div>
      ) : paginatedRows.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No assigned tasks match your current filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Clear the search query or reset filters to view assigned maintenance tasks.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                <th className="py-3 pr-3 pl-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Complaint ID
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3">Complaint Title</th>
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">Building / Location</th>
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('priority')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Priority
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('assignedDate')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Assigned Date
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('status')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Status
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paginatedRows.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#F8FAFC]">
                  <td className="py-3.5 pr-3 pl-3 text-xs font-bold text-[#0F172A]">
                    {item.displayId}
                  </td>
                  <td className="max-w-[230px] py-3.5 pr-3 font-medium text-[#0F172A]">
                    <p className="truncate">{item.title}</p>
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-600">
                    {item.category}
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-600">
                    {item.building} · {item.roomNumber}
                  </td>
                  <td
                    className={`py-3.5 pr-3 text-xs ${
                      PRIORITY_COLORS[item.priority] || 'text-slate-700'
                    }`}
                  >
                    {item.priority}
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-500">
                    {item.assignedDate}
                  </td>
                  <td className="py-3.5 pr-3">
                    <StatusBadge label={item.status} />
                  </td>
                  <td className="py-3.5 pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => openTaskDetail(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4 text-xs text-slate-600">
          <p>
            Showing {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredAndSorted.length)} of{' '}
            {filteredAndSorted.length} tasks
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#0F172A] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Prev
            </button>
            <span className="font-semibold text-[#0F172A]">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#0F172A] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
