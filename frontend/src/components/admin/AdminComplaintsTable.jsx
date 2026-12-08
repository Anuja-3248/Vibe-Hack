import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAdminSample } from '../../context/adminSampleContextObject'
import {
  ADMIN_CATEGORIES,
  ADMIN_PRIORITIES,
} from '../../data/adminSampleData'
import { AlertBanner } from '../common/AlertBanner'
import { ComplaintVisualCard } from '../common/ComplaintVisualCard'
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

const STATUS_OPTIONS = ['All', 'Submitted', 'Assigned', 'In Progress', 'Resolved']

/**
 * Reusable Admin Complaint Management table backed by live Supabase `public.issues`.
 */
export function AdminComplaintsTable({
  title = 'Complaint Management',
  fixedStatus = null,
  pageSize = 6,
}) {
  const {
    complaints,
    loading,
    error,
    refreshComplaints,
    searchQuery,
    setSearchQuery,
    openComplaintDetail,
  } = useAdminSample()

  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortField, setSortField] = useState('createdAt')
  const [sortDirection, setSortDirection] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState('table') // 'table' | 'cards'

  const effectiveStatusFilter = fixedStatus || statusFilter

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = complaints.filter((item) => {
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.displayId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.student.name.toLowerCase().includes(q) ||
        item.building.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter
      const matchesPriority =
        priorityFilter === 'All' || item.priority === priorityFilter
      const matchesStatus =
        effectiveStatusFilter === 'All' || item.status === effectiveStatusFilter

      return (
        matchesSearch && matchesCategory && matchesPriority && matchesStatus
      )
    })

    return [...filtered].sort((a, b) => {
      let compare
      if (sortField === 'priority') {
        compare =
          (PRIORITY_WEIGHT[a.priority] || 0) -
          (PRIORITY_WEIGHT[b.priority] || 0)
      } else if (sortField === 'status') {
        compare = a.status.localeCompare(b.status)
      } else if (sortField === 'student') {
        compare = a.student.name.localeCompare(b.student.name)
      } else if (sortField === 'id') {
        compare = a.displayId.localeCompare(b.displayId)
      } else {
        compare =
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      }

      return sortDirection === 'asc' ? compare : -compare
    })
  }, [
    complaints,
    searchQuery,
    categoryFilter,
    priorityFilter,
    effectiveStatusFilter,
    sortField,
    sortDirection,
  ])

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
    setCategoryFilter('All')
    setPriorityFilter('All')
    if (!fixedStatus) setStatusFilter('All')
    setCurrentPage(1)
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
            <ClipboardList className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              {title} ({filteredAndSorted.length})
            </h2>
            <p className="text-xs text-slate-500">
              Live database records · Click View Complaint to inspect details and update status
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div
            className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
            role="group"
            aria-label="Admin queue layout"
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-[#0F172A] shadow-2xs'
                  : 'text-slate-500 hover:text-[#0F172A]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white text-[#0F172A] shadow-2xs'
                  : 'text-slate-500 hover:text-[#0F172A]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Cards
            </button>
          </div>
          <button
            type="button"
            onClick={refreshComplaints}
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

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
            placeholder="Filter by ID, student, title..."
            aria-label="Filter complaints"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value)
            setCurrentPage(1)
          }}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
        >
          <option value="All">All Categories</option>
          {ADMIN_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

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
          {ADMIN_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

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
      </div>

      {error ? (
        <div className="mt-5">
          <AlertBanner variant="error" message={error} />
        </div>
      ) : loading ? (
        <div className="py-14 text-center">
          <LoadingSpinner label="Loading campus complaints..." />
        </div>
      ) : complaints.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No complaints have been submitted yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Complaints submitted by students will appear here automatically.
          </p>
        </div>
      ) : paginatedRows.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No complaints match the active filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust search criteria or reset filters to view campus issues.
          </p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {paginatedRows.map((item) => (
            <ComplaintVisualCard
              key={item.id}
              complaint={item}
              studentName={item.student.name}
              onSelect={openComplaintDetail}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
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
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('student')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Student Name
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3">Complaint Title</th>
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">Building</th>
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
                    onClick={() => toggleSort('status')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Status
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pr-3">Assigned Staff</th>
                <th className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('createdAt')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Submitted Date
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
                  <td className="py-3.5 pr-3 text-xs font-medium text-slate-700">
                    {item.student.name}
                  </td>
                  <td className="max-w-[240px] py-3.5 pr-3 font-medium text-[#0F172A]">
                    <p className="truncate">{item.title}</p>
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-600">
                    {item.category}
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-600">
                    {item.building}
                  </td>
                  <td
                    className={`py-3.5 pr-3 text-xs ${
                      PRIORITY_COLORS[item.priority] || 'text-slate-700'
                    }`}
                  >
                    {item.priority}
                  </td>
                  <td className="py-3.5 pr-3">
                    <StatusBadge label={item.status} />
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-600">
                    {item.assignedStaffName ? (
                      <div>
                        <p className="font-semibold text-[#0F172A]">
                          {item.assignedStaffName}
                        </p>
                        {item.assignedDate && (
                          <p className="text-[11px] text-slate-400">
                            {item.assignedDate}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-500">
                    {item.submittedDate}
                  </td>
                  <td className="py-3.5 pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => openComplaintDetail(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      View Complaint
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4 text-xs text-slate-600">
          <p>
            Showing {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredAndSorted.length)} of{' '}
            {filteredAndSorted.length} complaints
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
