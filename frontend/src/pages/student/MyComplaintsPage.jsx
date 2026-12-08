import {
  Building2,
  Calendar,
  ClipboardList,
  Eye,
  FilePlus2,
  LayoutGrid,
  List,
  MapPin,
  RefreshCw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { ComplaintPhotoPreview } from '../../components/common/ComplaintPhotoPreview'
import { ComplaintVisualCard } from '../../components/common/ComplaintVisualCard'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useAuth } from '../../context/authContextObject'
import { COMPLAINT_CATEGORIES } from '../../data/studentSampleData'
import { DashboardLayout } from '../../layouts/DashboardLayout'
import { fetchStudentIssues, formatDbError } from '../../services/complaintService'
import { supabase } from '../../supabaseClient'

const PRIORITY_COLORS = {
  Critical: 'text-rose-700',
  Urgent: 'text-rose-600',
  High: 'text-[#DC2626]',
  Medium: 'text-[#D97706]',
  Low: 'text-[#16A34A]',
}

const STATUS_OPTIONS = ['All', 'Submitted', 'Assigned', 'In Progress', 'Resolved']
const PRIORITY_OPTIONS = ['All', 'Urgent', 'Critical', 'High', 'Medium', 'Low']

/**
 * Student My Complaints list & detail modal connected to real Supabase records.
 */
export function MyComplaintsPage() {
  const { user } = useAuth()
  const studentId = user?.id ?? null

  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [viewMode, setViewMode] = useState('table') // 'table' | 'cards'

  const [issuesState, setIssuesState] = useState({
    resolvedUserId: null,
    items: [],
    error: '',
  })

  useEffect(() => {
    if (!studentId) return undefined
    let cancelled = false

    fetchStudentIssues(studentId)
      .then((items) => {
        if (!cancelled) {
          setIssuesState({ resolvedUserId: studentId, items, error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setIssuesState({
            resolvedUserId: studentId,
            items: [],
            error: formatDbError(err, 'Failed to load your complaint history.'),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [studentId])

  useEffect(() => {
    if (!studentId || typeof window === 'undefined') return undefined

    const syncNow = () => {
      fetchStudentIssues(studentId)
        .then((items) =>
          setIssuesState({ resolvedUserId: studentId, items, error: '' }),
        )
        .catch(() => {})
    }

    window.addEventListener('focus', syncNow)

    const channel = supabase
      .channel(`student-complaints-${studentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'issues',
          filter: `student_id=eq.${studentId}`,
        },
        syncNow,
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'issue_updates' },
        syncNow,
      )
      .subscribe()

    return () => {
      window.removeEventListener('focus', syncNow)
      supabase.removeChannel(channel)
    }
  }, [studentId])

  const handleRetry = useCallback(async () => {
    if (!studentId) return
    setIssuesState((prev) => ({ ...prev, resolvedUserId: null, error: '' }))
    try {
      const items = await fetchStudentIssues(studentId)
      setIssuesState({ resolvedUserId: studentId, items, error: '' })
    } catch (err) {
      setIssuesState({
        resolvedUserId: studentId,
        items: [],
        error: formatDbError(err, 'Failed to load your complaint history.'),
      })
    }
  }, [studentId])

  const loading = Boolean(studentId && issuesState.resolvedUserId !== studentId)
  const complaints = useMemo(
    () =>
      studentId && issuesState.resolvedUserId === studentId
        ? issuesState.items
        : [],
    [studentId, issuesState],
  )
  const loadError =
    studentId && issuesState.resolvedUserId === studentId ? issuesState.error : ''

  const selectedId = searchParams.get('id')
  const selectedComplaint =
    complaints.find((item) => item.id === selectedId) || null

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return complaints.filter((item) => {
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.displayId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.building.toLowerCase().includes(q) ||
        item.roomNumber.toLowerCase().includes(q)
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter
      const matchesPriority =
        priorityFilter === 'All' || item.priority === priorityFilter

      return (
        matchesSearch && matchesStatus && matchesCategory && matchesPriority
      )
    })
  }, [complaints, searchQuery, statusFilter, categoryFilter, priorityFilter])

  const openComplaint = (id) => {
    const next = new URLSearchParams(searchParams)
    next.set('id', id)
    setSearchParams(next)
  }

  const closeComplaint = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('id')
    setSearchParams(next)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setPriorityFilter('All')
  }

  return (
    <DashboardLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              My Complaints
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              View submitted campus issues, filter by status, and inspect resolution
              updates.
            </p>
          </div>
          <Link
            to="/student/submit-complaint"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Submit New Complaint
          </Link>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-status"
                className="mb-1 block text-xs font-semibold text-slate-500"
              >
                Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="mb-1 block text-xs font-semibold text-slate-500"
              >
                Category
              </label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              >
                <option value="All">All</option>
                {COMPLAINT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-priority"
                className="mb-1 block text-xs font-semibold text-slate-500"
              >
                Priority
              </label>
              <select
                id="filter-priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Complaints Table / Loading / Error / Empty State */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Complaint History ({filteredComplaints.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
                role="group"
                aria-label="Complaint layout view"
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
                onClick={handleRetry}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>
          </div>

          {loadError ? (
            <div className="space-y-3 py-4">
              <AlertBanner variant="error" message={loadError} />
            </div>
          ) : loading ? (
            <div className="py-14 text-center">
              <LoadingSpinner label="Loading your complaints..." />
            </div>
          ) : complaints.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#0F172A]">
                You haven&apos;t submitted any complaints yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Report a campus issue to track its triage and resolution progress here.
              </p>
              <Link
                to="/student/submit-complaint"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                Submit New Complaint
              </Link>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#0F172A]">
                No complaints match your current filters
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing the search query or resetting status and category filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
              >
                Show All Complaints
              </button>
            </div>
          ) : viewMode === 'cards' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredComplaints.map((item) => (
                <ComplaintVisualCard
                  key={item.id}
                  complaint={item}
                  onSelect={openComplaint}
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-3 pl-3">ID</th>
                    <th className="py-2.5 pr-3">Title</th>
                    <th className="py-2.5 pr-3">Location</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Priority</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 pr-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredComplaints.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="py-3.5 pr-3 pl-3 text-xs font-semibold text-slate-500">
                        {item.displayId}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-[#0F172A]">
                        {item.title}
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-slate-600">
                        {item.building} · {item.roomNumber}
                      </td>
                      <td className="py-3.5 pr-3 text-slate-600">{item.category}</td>
                      <td
                        className={`py-3.5 pr-3 font-semibold ${
                          PRIORITY_COLORS[item.priority] || 'text-slate-700'
                        }`}
                      >
                        {item.priority}
                      </td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge label={item.status} />
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-slate-500">
                        {item.date}
                      </td>
                      <td className="py-3.5 pr-3 text-right">
                        <button
                          type="button"
                          onClick={() => openComplaint(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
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

      {/* Complaint Details Modal */}
      {selectedComplaint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="complaint-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#0D9488]">
                    {selectedComplaint.displayId}
                  </span>
                  <StatusBadge label={selectedComplaint.status} />
                  <StatusBadge label={selectedComplaint.priority} />
                </div>
                <h2
                  id="complaint-modal-title"
                  className="mt-1.5 text-lg font-bold text-[#0F172A]"
                >
                  {selectedComplaint.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeComplaint}
                aria-label="Close complaint details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    Location
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {selectedComplaint.building} ({selectedComplaint.roomNumber})
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Building2
                      className="h-3.5 w-3.5 text-[#0D9488]"
                      aria-hidden="true"
                    />
                    Department
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {selectedComplaint.department}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <UserCheck
                      className="h-3.5 w-3.5 text-[#0D9488]"
                      aria-hidden="true"
                    />
                    Assignment
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {selectedComplaint.assignedStaff}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Description
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {selectedComplaint.description}
                </p>
              </div>

              {selectedComplaint.photoUrl && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Uploaded Photograph
                  </h3>
                  <ComplaintPhotoPreview
                    photoPath={selectedComplaint.photoUrl}
                    alt={selectedComplaint.title}
                  />
                </div>
              )}

              <div className="rounded-xl border border-[#BAE6FD]/80 bg-[#F0F9FF] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                    <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    AI Analysis Suggestions
                  </p>
                  {selectedComplaint.aiPriority && (
                    <StatusBadge label={selectedComplaint.aiPriority} />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {selectedComplaint.aiSummary ||
                    'AI triage suggestions have not been generated for this complaint yet.'}
                </p>
                {(selectedComplaint.aiCategory || selectedComplaint.aiDepartment) && (
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                    {selectedComplaint.aiCategory && (
                      <span>
                        <strong className="text-[#0F172A]">Suggested Category:</strong>{' '}
                        {selectedComplaint.aiCategory}
                      </span>
                    )}
                    {selectedComplaint.aiDepartment && (
                      <span>
                        <strong className="text-[#0F172A]">Suggested Department:</strong>{' '}
                        {selectedComplaint.aiDepartment}
                      </span>
                    )}
                  </div>
                )}
                {selectedComplaint.aiReason && (
                  <p className="mt-1.5 text-[11px] text-slate-600">
                    <strong className="text-[#0F172A]">Priority Reason:</strong>{' '}
                    {selectedComplaint.aiReason}
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Advisory AI suggestion — final triage and assignment are confirmed by campus administrators.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Status Timeline
                </h3>
                <ol className="mt-3 space-y-3 border-l-2 border-[#E2E8F0] pl-4">
                  {selectedComplaint.updates.map((update) => (
                    <li key={update.id || update.timestamp} className="relative space-y-0.5">
                      <span
                        className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full bg-[#0D9488]"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge label={update.status} />
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {update.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{update.note}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={closeComplaint}
                className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E293B]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
