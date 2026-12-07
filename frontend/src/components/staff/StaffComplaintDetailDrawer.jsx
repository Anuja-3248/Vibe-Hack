import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  MessageSquarePlus,
  PlayCircle,
  UserCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStaffSample } from '../../context/staffSampleContextObject'
import { formatDbError } from '../../services/complaintService'
import { AlertBanner } from '../common/AlertBanner'
import { Button } from '../common/Button'
import { StatusBadge } from '../common/StatusBadge'

/**
 * Inner complaint detail and live Supabase progress-update panel keyed by task ID.
 */
function StaffTaskDetailContent({ task, onClose }) {
  const { acknowledgeTask, addWorkNote, updateTaskStatus } = useStaffSample()

  const [workNote, setWorkNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [pendingTransition, setPendingTransition] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleAcknowledge = async () => {
    if (isSaving) return
    setNoteError('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      await acknowledgeTask(task.id)
      setSuccessMessage(`Task ${task.displayId} acknowledged and logged.`)
    } catch (err) {
      setNoteError(formatDbError(err, 'Could not acknowledge task.'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddNoteOnly = async (event) => {
    event.preventDefault()
    if (isSaving) return

    setNoteError('')
    setSuccessMessage('')

    if (!workNote.trim()) {
      setNoteError('Please enter a work progress note before saving.')
      return
    }

    setIsSaving(true)
    try {
      await addWorkNote(task.id, workNote)
      setWorkNote('')
      setSuccessMessage('Work progress note saved to issue updates.')
    } catch (err) {
      setNoteError(formatDbError(err, 'Could not save work note.'))
    } finally {
      setIsSaving(false)
    }
  }

  const requestStatusChange = (nextStatus) => {
    if (isSaving) return
    setNoteError('')
    setSuccessMessage('')

    if (nextStatus === 'Resolved' && !workNote.trim()) {
      setNoteError(
        'Please enter a final resolution note describing the completed repair before marking as Resolved.',
      )
      return
    }

    setPendingTransition(nextStatus)
  }

  const confirmStatusChange = async () => {
    if (!pendingTransition || isSaving) return

    const targetStatus = pendingTransition
    setPendingTransition(null)
    setNoteError('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      await updateTaskStatus({
        taskId: task.id,
        nextStatus: targetStatus,
        noteText: workNote,
      })
      setWorkNote('')
      setSuccessMessage(
        `Complaint ${task.displayId} updated to "${targetStatus}" in Supabase.`,
      )
    } catch (err) {
      setNoteError(
        formatDbError(err, `Failed to update status to ${targetStatus}.`),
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
              {task.displayId}
            </span>
            <StatusBadge label={task.status} />
            <StatusBadge label={task.priority} />
          </div>
          <h2
            id="staff-task-drawer-title"
            className="mt-2 text-lg font-bold text-white"
          >
            {task.title}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Submitted {task.submittedDate} · Assigned {task.assignedDate} ·{' '}
            {task.category}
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
        {successMessage && (
          <AlertBanner
            variant="success"
            title="Update Saved"
            message={successMessage}
          />
        )}

        {/* Location & Assignment Info */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Location Details
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#0F172A]">
              {task.building}
            </p>
            <p className="text-xs text-slate-600">
              Room / Area: {task.roomNumber}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Category: {task.category}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Assignment Information
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#0F172A]">
              Assigned by {task.assignedBy}
            </p>
            <p className="text-xs text-slate-600">
              Assigned Date: {task.assignedDate}
            </p>
            {task.adminNote && (
              <p className="mt-1 text-xs text-slate-600">
                Admin Note: {task.adminNote}
              </p>
            )}
          </div>
        </div>

        {/* Issue Description */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Issue Description
          </h3>
          <p className="mt-2 rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm leading-relaxed text-slate-700">
            {task.description}
          </p>
        </div>

        {/* Uploaded Photo (when available) */}
        {task.photoUrl && (
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Uploaded Complaint Photo
            </h3>
            <div className="mt-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
              <img
                src={task.photoUrl}
                alt={task.title}
                className="h-48 w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Update Complaint Progress */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Update Complaint Progress
            </h3>
            <StatusBadge label={task.status} />
          </div>

          {task.status === 'Resolved' ? (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Task Completed &amp; Resolved</p>
                <p className="mt-0.5">
                  This complaint has been marked as Resolved
                  {task.completionDate ? ` (${task.completionDate})` : ''}.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAddNoteOnly} className="space-y-4">
              {noteError && <AlertBanner variant="error" message={noteError} />}

              {task.status === 'Assigned' && !task.acknowledged && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                  <p className="text-xs font-medium text-blue-900">
                    Acknowledge receipt of this task or start work when ready.
                  </p>
                  <button
                    type="button"
                    onClick={handleAcknowledge}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-50"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Acknowledge Task
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="staff-work-note"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                >
                  Work Progress / Resolution Note
                </label>
                <textarea
                  id="staff-work-note"
                  rows={3}
                  value={workNote}
                  disabled={isSaving}
                  onChange={(e) => {
                    setWorkNote(e.target.value)
                    if (noteError) setNoteError('')
                  }}
                  placeholder="Describe inspection findings, parts replaced, or final repair summary..."
                  className="block w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  loading={isSaving}
                >
                  <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                  Add Work Note
                </Button>

                <div className="flex flex-wrap gap-2">
                  {task.status === 'Assigned' && (
                    <Button
                      type="button"
                      variant="navy"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => requestStatusChange('In Progress')}
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      Start Work (In Progress)
                    </Button>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => requestStatusChange('Resolved')}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Mark as Resolved
                  </Button>
                </div>
              </div>
            </form>
          )}
        </section>

        {/* Previous Status Updates */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Status Updates ({task.updates.length})
          </h3>
          <ol className="mt-3 space-y-3 border-l-2 border-[#E2E8F0] pl-4">
            {task.updates.map((entry, idx) => (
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
                <p className="text-xs text-slate-600">{entry.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Confirmation Dialog before status change */}
      {pendingTransition && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#0F172A]/60 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-status-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h4
                  id="confirm-status-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {pendingTransition === 'Resolved'
                    ? 'Confirm Complaint Resolution'
                    : 'Confirm Status Change'}
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Update{' '}
                  <span className="font-semibold text-[#0F172A]">
                    {task.displayId}
                  </span>{' '}
                  from <span className="font-semibold">{task.status}</span> to{' '}
                  <span className="font-semibold text-[#0D9488]">
                    {pendingTransition}
                  </span>
                  ?
                </p>
              </div>
            </div>

            {workNote.trim() && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-slate-700">
                <span className="font-semibold text-[#0F172A]">
                  {pendingTransition === 'Resolved'
                    ? 'Final Resolution Note: '
                    : 'Work Note: '}
                </span>
                {workNote.trim()}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPendingTransition(null)}
              >
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={confirmStatusChange}>
                {pendingTransition === 'Resolved'
                  ? 'Confirm & Resolve'
                  : 'Confirm Update'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Slide-over detail drawer for Maintenance Staff assigned tasks.
 */
export function StaffComplaintDetailDrawer() {
  const { selectedTask, closeTaskDetail } = useStaffSample()

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape' && selectedTask) {
        closeTaskDetail()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [selectedTask, closeTaskDetail])

  if (!selectedTask) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-task-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#0F172A]/55"
        aria-hidden="true"
        onClick={closeTaskDetail}
      />
      <div className="relative z-10 h-full w-full max-w-2xl shadow-2xl">
        <StaffTaskDetailContent
          key={`${selectedTask.id}-${selectedTask.status}-${selectedTask.updates.length}`}
          task={selectedTask}
          onClose={closeTaskDetail}
        />
      </div>
    </div>
  )
}
