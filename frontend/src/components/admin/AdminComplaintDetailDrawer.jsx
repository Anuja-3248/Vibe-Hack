import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  User,
  UserCheck,
  Wand2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAdminSample } from '../../context/adminSampleContextObject'
import {
  ADMIN_CATEGORIES,
  ADMIN_DEPARTMENTS,
  ADMIN_PRIORITIES,
} from '../../data/adminSampleData'
import { formatDbError, WORKFLOW_STATUSES } from '../../services/complaintService'
import { AlertBanner } from '../common/AlertBanner'
import { Button } from '../common/Button'
import { ComplaintPhotoPreview } from '../common/ComplaintPhotoPreview'
import { StatusBadge } from '../common/StatusBadge'
import { ShineBorder } from '../ui/ShineBorder'

/**
 * Inner Admin complaint details, staff assignment (with confirmation dialog), and updates.
 */
function ComplaintDetailContent({ complaint, onClose }) {
  const {
    complaints,
    staffList,
    assignStaffToComplaint,
    updateComplaintStatus,
    analyzeComplaintWithAi,
  } = useAdminSample()

  const isAlreadyAssigned = Boolean(complaint.assignedStaffId)

  const [confirmedCategory, setConfirmedCategory] = useState(
    complaint.category || 'Other',
  )
  const [confirmedPriority, setConfirmedPriority] = useState(complaint.priority)
  const [confirmedDepartment, setConfirmedDepartment] = useState(
    complaint.department && complaint.department !== 'Pending Review'
      ? complaint.department
      : '',
  )
  const [selectedStaffId, setSelectedStaffId] = useState(
    complaint.assignedStaffId || '',
  )
  const [showAllStaff, setShowAllStaff] = useState(true)
  const [assignmentNote, setAssignmentNote] = useState('')
  const [status, setStatus] = useState(complaint.status)
  const [statusNote, setStatusNote] = useState('')

  const [aiPreview, setAiPreview] = useState(null)
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false)
  const [aiError, setAiError] = useState('')

  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const effectiveAi = aiPreview
    ? {
        hasAnalysis: true,
        summary: aiPreview.summary,
        suggestedCategory: aiPreview.category,
        recommendedPriority: aiPreview.priority,
        suggestedDepartment: aiPreview.department,
        explanation: aiPreview.priorityReason,
      }
    : complaint.aiRecommendation

  const categoryOptions = ADMIN_CATEGORIES.includes(confirmedCategory)
    ? ADMIN_CATEGORIES
    : [confirmedCategory, ...ADMIN_CATEGORIES]

  const departmentOptions =
    confirmedDepartment && !ADMIN_DEPARTMENTS.includes(confirmedDepartment)
      ? [confirmedDepartment, ...ADMIN_DEPARTMENTS]
      : ADMIN_DEPARTMENTS

  const handleRunAiAnalysis = async () => {
    if (isAnalyzingAi) return
    setAiError('')
    setIsAnalyzingAi(true)

    const result = await analyzeComplaintWithAi({
      issueId: complaint.id,
      title: complaint.title,
      description: complaint.description,
    })

    if (result.ok) {
      setAiPreview(result.analysis)
    } else {
      setAiError(
        result.message || 'AI analysis is unavailable right now. Review manually.',
      )
    }
    setIsAnalyzingAi(false)
  }

  const handleApplyAiSuggestions = () => {
    if (!effectiveAi?.hasAnalysis) return
    if (effectiveAi.suggestedCategory) {
      setConfirmedCategory(effectiveAi.suggestedCategory)
    }
    if (effectiveAi.recommendedPriority) {
      setConfirmedPriority(effectiveAi.recommendedPriority)
    }
    if (effectiveAi.suggestedDepartment) {
      setConfirmedDepartment(effectiveAi.suggestedDepartment)
    }
    setSaveSuccess(
      'AI suggestions loaded into the confirmation form below. Review and save or assign when ready.',
    )
  }

  const activeTaskCounts = complaints.reduce((acc, item) => {
    if (item.assignedStaffId && item.status !== 'Resolved') {
      acc[item.assignedStaffId] = (acc[item.assignedStaffId] || 0) + 1
    }
    return acc
  }, {})

  const totalAssignedCounts = complaints.reduce((acc, item) => {
    if (item.assignedStaffId) {
      acc[item.assignedStaffId] = (acc[item.assignedStaffId] || 0) + 1
    }
    return acc
  }, {})

  const visibleStaff =
    showAllStaff || !confirmedDepartment
      ? staffList
      : staffList.filter((s) => s.department === confirmedDepartment)

  const selectedStaffMember =
    staffList.find((s) => s.id === selectedStaffId) || null

  const handleRequestAssignment = (event) => {
    event.preventDefault()
    if (isSaving || isAlreadyAssigned) return

    setFormError('')
    setSaveSuccess('')

    if (!selectedStaffId || !selectedStaffMember) {
      setFormError('Please select a maintenance staff member before assigning.')
      return
    }

    setConfirmDialogOpen(true)
  }

  const handleConfirmAssignment = async () => {
    if (isSaving || isAlreadyAssigned || !selectedStaffMember) return

    setConfirmDialogOpen(false)
    setFormError('')
    setSaveSuccess('')
    setIsSaving(true)

    try {
      await assignStaffToComplaint({
        issueId: complaint.id,
        staffId: selectedStaffId,
        category: confirmedCategory,
        priority: confirmedPriority,
        department: confirmedDepartment || selectedStaffMember.department,
        assignmentNote,
      })
      setAssignmentNote('')
      setSaveSuccess(
        `Complaint ${complaint.displayId} assigned to ${selectedStaffMember.name} and status updated to "Assigned".`,
      )
    } catch (err) {
      setFormError(
        formatDbError(err, 'Failed to assign complaint. Please retry.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveStatusUpdate = async (event) => {
    event.preventDefault()
    if (isSaving) return

    setFormError('')
    setSaveSuccess('')
    setIsSaving(true)

    try {
      await updateComplaintStatus({
        issueId: complaint.id,
        status,
        category: confirmedCategory,
        priority: confirmedPriority,
        suggestedDepartment: confirmedDepartment,
        note: statusNote,
      })
      setStatusNote('')
      setSaveSuccess(
        `Complaint updated to "${status}" (${confirmedPriority} priority) and logged in issue updates.`,
      )
    } catch (err) {
      setFormError(
        formatDbError(err, 'Failed to update complaint status. Please retry.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="relative flex h-full flex-col bg-white">
      {/* Drawer Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] bg-[#0F172A] px-6 py-5 text-white">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#1E293B] px-2.5 py-0.5 text-xs font-bold text-[#14B8A6]">
              {complaint.displayId}
            </span>
            <StatusBadge label={complaint.status} />
            <StatusBadge label={complaint.priority} />
          </div>
          <h2
            id="admin-complaint-drawer-title"
            className="mt-2 text-lg font-bold text-white"
          >
            {complaint.title}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Submitted on {complaint.submittedDate} · {complaint.category}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close complaint details"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#1E293B] hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        {saveSuccess && (
          <AlertBanner
            variant="success"
            title="Action Saved"
            message={saveSuccess}
          />
        )}

        {/* Student & Location Details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <User className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Student Information
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#0F172A]">
              {complaint.student.name}
            </p>
            <p className="text-xs text-slate-600">
              ID: {complaint.student.id} · {complaint.student.department}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <Mail className="h-3 w-3" aria-hidden="true" />
              {complaint.student.email}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Location &amp; Assignment
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#0F172A]">
              {complaint.building}
            </p>
            <p className="text-xs text-slate-600">
              Room / Zone: {complaint.roomNumber}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-600">
              <UserCheck className="h-3 w-3 text-[#0D9488]" aria-hidden="true" />
              {complaint.assignedStaffName
                ? `Assigned to ${complaint.assignedStaffName}${
                    complaint.assignedDate ? ` · ${complaint.assignedDate}` : ''
                  }`
                : 'Awaiting maintenance staff assignment'}
            </p>
          </div>
        </div>

        {/* Full Description */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Full Description
          </h3>
          <p className="mt-2 rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm leading-relaxed text-slate-700">
            {complaint.description}
          </p>
        </div>

        {/* Uploaded Photograph (when available) */}
        {complaint.photoUrl && (
          <div>
            <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Uploaded Photograph
            </h3>
            <ComplaintPhotoPreview
              photoPath={complaint.photoUrl}
              alt={complaint.title}
            />
          </div>
        )}

        {/* AI Recommendation Context */}
        <section className="relative overflow-hidden rounded-2xl border border-[#BAE6FD] bg-gradient-to-br from-[#EFF6FF] via-[#F0FDFA] to-[#E0F2FE] p-5">
          <ShineBorder
            borderWidth={1.5}
            duration={16}
            shineColor={['#0D9488', '#38BDF8', '#14B8A6']}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0D9488] shadow-xs">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  AI Recommendation Context
                </h3>
                <p className="text-[11px] font-medium text-slate-500">
                  Advisory Gemini suggestions — never auto-assigns staff or changes status
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunAiAnalysis}
                disabled={isAnalyzingAi}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0D9488] hover:text-[#0D9488] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isAnalyzingAi ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {isAnalyzingAi
                  ? 'Analyzing...'
                  : effectiveAi.hasAnalysis
                    ? 'Refresh AI'
                    : 'Run AI Analysis'}
              </button>

              {effectiveAi.hasAnalysis && (
                <button
                  type="button"
                  onClick={handleApplyAiSuggestions}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Load Suggestions
                </button>
              )}
            </div>
          </div>

          {aiError && (
            <div className="mt-3">
              <AlertBanner variant="info" message={aiError} />
            </div>
          )}

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-white/80 bg-white/90 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                AI Summary
              </p>
              <p className="mt-1 text-xs leading-relaxed font-medium text-[#0F172A]">
                {effectiveAi.summary}
              </p>
              {effectiveAi.hasAnalysis && effectiveAi.explanation && (
                <p className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold text-[#0F172A]">Priority Rationale:</span>{' '}
                  {effectiveAi.explanation}
                </p>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-white/80 bg-white/90 p-3">
                <p className="text-[11px] text-slate-500">AI Suggested Category</p>
                <p className="mt-0.5 text-xs font-bold text-[#0F172A]">
                  {effectiveAi.suggestedCategory || 'Pending AI'}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Current: {complaint.category}
                </p>
              </div>
              <div className="rounded-xl border border-white/80 bg-white/90 p-3">
                <p className="text-[11px] text-slate-500">AI Suggested Priority</p>
                <div className="mt-1">
                  {effectiveAi.recommendedPriority ? (
                    <StatusBadge label={effectiveAi.recommendedPriority} />
                  ) : (
                    <span className="text-xs font-semibold text-slate-500">
                      Pending AI
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                  Current: {complaint.priority}
                </p>
              </div>
              <div className="rounded-xl border border-white/80 bg-white/90 p-3">
                <p className="text-[11px] text-slate-500">AI Suggested Department</p>
                <p className="mt-0.5 text-xs font-bold text-[#0F172A]">
                  {effectiveAi.suggestedDepartment || 'Pending AI'}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Confirmed: {complaint.department}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-[11px] text-slate-600">
              <ShieldAlert
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                aria-hidden="true"
              />
              <span>
                AI suggestions are advisory only. Administrators confirm final category, priority, department, and staff assignment below.
              </span>
            </div>
          </div>
        </section>

        {/* Staff Assignment or Active Assignment Summary */}
        {!isAlreadyAssigned ? (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                Assign Maintenance Staff
              </h3>
            </div>

            <form onSubmit={handleRequestAssignment} className="space-y-4">
              {formError && <AlertBanner variant="error" message={formError} />}

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="admin-confirm-category"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]"
                  >
                    Confirm Category
                  </label>
                  <select
                    id="admin-confirm-category"
                    value={confirmedCategory}
                    onChange={(e) => setConfirmedCategory(e.target.value)}
                    disabled={isSaving}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-priority"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]"
                  >
                    Confirm Priority
                  </label>
                  <select
                    id="admin-confirm-priority"
                    value={confirmedPriority}
                    onChange={(e) => setConfirmedPriority(e.target.value)}
                    disabled={isSaving}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  >
                    {ADMIN_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-department"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]"
                  >
                    Maintenance Department
                  </label>
                  <select
                    id="admin-confirm-department"
                    value={confirmedDepartment}
                    onChange={(e) => {
                      setConfirmedDepartment(e.target.value)
                      setSelectedStaffId('')
                    }}
                    disabled={isSaving}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  >
                    <option value="">All / Auto from staff</option>
                    {departmentOptions.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Select Maintenance Staff ({visibleStaff.length} available)
                  </span>
                  {confirmedDepartment && (
                    <button
                      type="button"
                      onClick={() => setShowAllStaff((prev) => !prev)}
                      className="text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      {showAllStaff ? 'Filter by department' : 'Show all staff'}
                    </button>
                  )}
                </div>

                {visibleStaff.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center text-xs text-slate-500">
                    {staffList.length === 0
                      ? 'No maintenance staff profiles (`role = maintenance`) exist yet in Supabase.'
                      : 'No maintenance staff match the selected department. Click "Show all staff".'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {visibleStaff.map((staff) => {
                      const activeCount = activeTaskCounts[staff.id] || 0
                      const totalAssigned = totalAssignedCounts[staff.id] || 0
                      const isSelected = selectedStaffId === staff.id
                      return (
                        <label
                          key={staff.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                            isSelected
                              ? 'border-[#0D9488] bg-teal-50/50'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="assigned-staff"
                              value={staff.id}
                              checked={isSelected}
                              disabled={isSaving}
                              onChange={() => {
                                setSelectedStaffId(staff.id)
                                if (!confirmedDepartment && staff.department) {
                                  setConfirmedDepartment(staff.department)
                                }
                                setFormError('')
                              }}
                              className="h-4 w-4 accent-[#0D9488]"
                            />
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                              {staff.initials}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-[#0F172A]">
                                {staff.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {staff.department}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              {activeCount} active
                            </span>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {totalAssigned} assigned total
                            </p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-assignment-note"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Assignment Notes (Optional)
                </label>
                <input
                  id="admin-assignment-note"
                  type="text"
                  value={assignmentNote}
                  onChange={(e) => setAssignmentNote(e.target.value)}
                  disabled={isSaving}
                  placeholder="e.g. Inspect switchboard before afternoon lab..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="submit"
                  magnetic
                  loading={isSaving}
                  disabled={staffList.length === 0}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {isSaving ? 'Assigning...' : 'Assign Maintenance Staff'}
                </Button>
              </div>
            </form>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-teal-200 bg-teal-50/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserCheck
                    className="h-4 w-4 text-[#0D9488]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Active Maintenance Assignment
                  </h3>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0D9488] ring-1 ring-teal-200">
                  Assigned {complaint.assignedDate || '—'}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                {complaint.assignedStaffName || 'Maintenance Staff'}
              </p>
              {complaint.assignmentNote && (
                <p className="mt-1 text-xs text-slate-600">
                  Assignment Note: {complaint.assignmentNote}
                </p>
              )}
            </section>

            {/* Status Management Form (prevents duplicate assignment rows) */}
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Update Status &amp; Priority
                </h3>
              </div>

              <form onSubmit={handleSaveStatusUpdate} className="space-y-4">
                {formError && <AlertBanner variant="error" message={formError} />}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-update-status"
                      className="mb-1 block text-xs font-semibold text-[#0F172A]"
                    >
                      Workflow Status
                    </label>
                    <select
                      id="admin-update-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    >
                      {WORKFLOW_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-confirm-category-assigned"
                      className="mb-1 block text-xs font-semibold text-[#0F172A]"
                    >
                      Category
                    </label>
                    <select
                      id="admin-confirm-category-assigned"
                      value={confirmedCategory}
                      onChange={(e) => setConfirmedCategory(e.target.value)}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-confirm-priority"
                      className="mb-1 block text-xs font-semibold text-[#0F172A]"
                    >
                      Priority
                    </label>
                    <select
                      id="admin-confirm-priority"
                      value={confirmedPriority}
                      onChange={(e) => setConfirmedPriority(e.target.value)}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    >
                      {ADMIN_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-confirm-department-assigned"
                      className="mb-1 block text-xs font-semibold text-[#0F172A]"
                    >
                      Department
                    </label>
                    <select
                      id="admin-confirm-department-assigned"
                      value={confirmedDepartment}
                      onChange={(e) => setConfirmedDepartment(e.target.value)}
                      disabled={isSaving}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    >
                      <option value="">Pending Review</option>
                      {departmentOptions.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-status-note"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]"
                  >
                    Status Remark (Optional)
                  </label>
                  <input
                    id="admin-status-note"
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    disabled={isSaving}
                    placeholder="Add administrative status remark..."
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" magnetic loading={isSaving}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {isSaving ? 'Saving...' : 'Save Status Update'}
                  </Button>
                </div>
              </form>
            </section>
          </>
        )}

        {/* Complaint History */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Complaint History ({complaint.history.length})
          </h3>
          <ol className="mt-3 space-y-3 border-l-2 border-[#E2E8F0] pl-4">
            {complaint.history.map((entry, idx) => (
              <li
                key={entry.id || `${entry.timestamp}-${idx}`}
                className="relative space-y-0.5"
              >
                <span
                  className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full bg-[#0D9488]"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={entry.status} />
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {entry.timestamp}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#0F172A]">{entry.actor}</p>
                <p className="text-xs text-slate-600">{entry.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Confirmation Dialog before Saving Assignment */}
      {confirmDialogOpen && selectedStaffMember && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#0F172A]/60 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-assignment-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h4
                  id="confirm-assignment-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  Confirm Staff Assignment
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Assign complaint{' '}
                  <span className="font-semibold text-[#0F172A]">
                    {complaint.displayId}
                  </span>{' '}
                  to{' '}
                  <span className="font-semibold text-[#0D9488]">
                    {selectedStaffMember.name}
                  </span>{' '}
                  ({selectedStaffMember.department}) and update status to{' '}
                  <span className="font-semibold">Assigned</span>?
                </p>
              </div>
            </div>

            {assignmentNote.trim() && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-slate-700">
                <span className="font-semibold text-[#0F172A]">Note: </span>
                {assignmentNote.trim()}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirmDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={handleConfirmAssignment}>
                Confirm Assignment
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Slide-over detail drawer displaying Complaint Details, Staff Assignment, and Updates.
 */
export function AdminComplaintDetailDrawer() {
  const { selectedComplaint, closeComplaintDetail } = useAdminSample()

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape' && selectedComplaint) {
        closeComplaintDetail()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [selectedComplaint, closeComplaintDetail])

  if (!selectedComplaint) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-complaint-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#0F172A]/55"
        aria-hidden="true"
        onClick={closeComplaintDetail}
      />
      <div className="relative z-10 h-full w-full max-w-2xl shadow-2xl">
        <ComplaintDetailContent
          key={selectedComplaint.id}
          complaint={selectedComplaint}
          onClose={closeComplaintDetail}
        />
      </div>
    </div>
  )
}
