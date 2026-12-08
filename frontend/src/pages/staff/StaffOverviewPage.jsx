import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  History,
  RefreshCw,
  Wrench,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import campusBuildingImg from '../../assets/campus-building.jpg'
import staffTechnicianImg from '../../assets/staff-technician-1.jpg'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import AnimatedContent from '../../components/reactbits/AnimatedContent'
import BlurText from '../../components/reactbits/BlurText'
import CountUp from '../../components/reactbits/CountUp'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { usePrefersReducedMotion } from '../../components/reactbits/usePrefersReducedMotion'
import { useAuth } from '../../context/authContextObject'
import { useStaffSample } from '../../context/staffSampleContextObject'
import { formatDbError } from '../../services/complaintService'

/**
 * Maintenance Staff Overview (Panel 3) connected to live Supabase assignments & progress updates.
 */
export function StaffOverviewPage() {
  const prefersReducedMotion = usePrefersReducedMotion()
  const { profile, user } = useAuth()
  const {
    tasks,
    staffProfile,
    loading,
    error,
    refreshTasks,
    openTaskDetail,
    updateTaskStatus,
  } = useStaffSample()

  const activeTasks = tasks.filter((t) => t.status !== 'Resolved')
  const pendingCount = tasks.filter((t) => t.status === 'Assigned').length
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length
  const completedTasks = tasks.filter((t) => t.status === 'Resolved')
  const highPriorityCount = activeTasks.filter(
    (t) =>
      t.priority === 'High' ||
      t.priority === 'Urgent' ||
      t.priority === 'Critical',
  ).length

  const [selectedQuickTaskId, setSelectedQuickTaskId] = useState('')
  const [quickNote, setQuickNote] = useState('')
  const [quickStatus, setQuickStatus] = useState('In Progress')
  const [quickError, setQuickError] = useState('')
  const [quickSuccess, setQuickSuccess] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const currentQuickTask =
    activeTasks.find((t) => t.id === selectedQuickTaskId) ||
    activeTasks[0] ||
    null

  const handleRequestQuickUpdate = (event) => {
    event.preventDefault()
    if (isUpdating) return

    setQuickError('')
    setQuickSuccess('')

    if (!currentQuickTask) {
      setQuickError('No active tasks available to update.')
      return
    }
    if (quickStatus === 'Resolved' && !quickNote.trim()) {
      setQuickError('Add a final resolution note before marking as Resolved.')
      return
    }

    setConfirmOpen(true)
  }

  const handleConfirmQuickUpdate = async () => {
    if (!currentQuickTask || isUpdating) return

    setConfirmOpen(false)
    setQuickError('')
    setQuickSuccess('')
    setIsUpdating(true)

    try {
      await updateTaskStatus({
        taskId: currentQuickTask.id,
        nextStatus: quickStatus,
        noteText: quickNote,
      })
      setQuickNote('')
      setQuickSuccess(
        `Complaint ${currentQuickTask.displayId} updated to "${quickStatus}".`,
      )
    } catch (err) {
      setQuickError(
        formatDbError(err, 'Failed to update complaint status. Please retry.'),
      )
    } finally {
      setIsUpdating(false)
    }
  }

  const heroStatCards = [
    {
      label: 'Assigned',
      sub: `${pendingCount} awaiting start`,
      value: tasks.length,
      icon: Wrench,
      iconStyle: 'bg-blue-50 text-blue-600',
      topBorder: 'border-t-blue-500',
      valueColor: 'text-[#0F172A]',
    },
    {
      label: 'In Progress',
      sub: 'Active repairs',
      value: inProgressCount,
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-500',
      topBorder: 'border-t-amber-500',
      valueColor: 'text-[#0F172A]',
    },
    {
      label: 'Completed',
      sub: 'Marked resolved',
      value: completedTasks.length,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-[#10B981]',
      topBorder: 'border-t-[#10B981]',
      valueColor: 'text-[#10B981]',
    },
    {
      label: 'High Priority',
      sub: 'Urgent queue',
      value: highPriorityCount,
      icon: AlertTriangle,
      iconStyle: 'bg-red-50 text-[#DC2626]',
      topBorder: 'border-t-[#DC2626]',
      valueColor: 'text-[#DC2626]',
    },
  ]

  const resolvedStaffName =
    profile?.full_name || user?.email?.split('@')[0] || staffProfile.fullName
  const firstName = resolvedStaffName.split(' ')[0]

  return (
    <div className="space-y-6">
      {/* Operational Split Banner */}
      <AnimatedContent
        distance={prefersReducedMotion ? 0 : 20}
        duration={prefersReducedMotion ? 0 : 0.45}
        initialOpacity={prefersReducedMotion ? 1 : 0}
        trigger="load"
      >
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] text-white shadow-[0_14px_34px_-8px_rgba(17,24,39,0.28)]">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-3 p-6 sm:p-8 lg:col-span-4">
              <span className="inline-flex w-fit items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                {staffProfile.department}
              </span>

              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
                <BlurText
                  text={`Hello, ${firstName}!`}
                  delay={100}
                  animateBy="words"
                  direction="top"
                  stepDuration={0.3}
                  blur={6}
                  distance={18}
                  trigger="load"
                />
              </h1>

              <p className="text-sm leading-relaxed text-slate-300">
                Keep our campus running smoothly — check urgent tasks, log
                repair progress, and resolve completed work.
              </p>

              <div className="pt-1">
                <Link
                  to="/staff/complaints"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0F766E]"
                >
                  View My Tasks
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[220px] lg:col-span-4 lg:min-h-[260px]">
              <img
                src={staffTechnicianImg}
                alt="Campus electrical maintenance technician inspecting switchbox"
                className="h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0 hidden bg-gradient-to-r from-[#111827] via-transparent to-[#111827]/40 lg:block"
                aria-hidden="true"
              />
              <div className="absolute bottom-3 left-3 rounded-lg bg-[#111827]/85 px-3 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/15">
                On-Site Maintenance Queue
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#161F30] p-4 sm:p-5 lg:col-span-4">
              {heroStatCards.map((card) => {
                const Icon = card.icon
                return (
                  <div
                    key={card.label}
                    className={`flex flex-col justify-between rounded-xl border border-slate-200 border-t-4 ${card.topBorder} bg-white p-3.5 text-[#0F172A] shadow-sm`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${card.iconStyle}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span
                        className={`text-2xl font-extrabold tracking-tight ${card.valueColor}`}
                      >
                        {loading ? (
                          '—'
                        ) : (
                          <CountUp
                            key={`${card.label}-${card.value}`}
                            to={card.value}
                            duration={prefersReducedMotion ? 0 : 1}
                            trigger="load"
                          />
                        )}
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <p className="text-xs font-bold text-[#0F172A]">
                        {card.label}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {card.sub}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </AnimatedContent>

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <AlertBanner variant="error" message={error} className="flex-1" />
          <button
            type="button"
            onClick={refreshTasks}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* 3-Column Field Workspace */}
      <AnimatedContent
        distance={prefersReducedMotion ? 0 : 20}
        duration={prefersReducedMotion ? 0 : 0.45}
        delay={prefersReducedMotion ? 0 : 0.08}
        initialOpacity={prefersReducedMotion ? 1 : 0}
        trigger="scroll"
      >
        <section className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#CBD5E1]/70 bg-white p-6 shadow-xs xl:col-span-6">
            <div className="flex items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
                  <ClipboardList
                    className="h-4 w-4 text-[#0D9488]"
                    aria-hidden="true"
                  />
                </span>
                <h2 className="text-base font-bold text-[#0F172A]">
                  My Assigned Complaints ({tasks.length})
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={refreshTasks}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F172A] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Refresh
                </button>
                <Link
                  to="/staff/complaints"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {loading ? (
              <div className="py-10 text-center">
                <LoadingSpinner label="Loading assigned complaints..." />
              </div>
            ) : tasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#0F172A]">
                  No complaints assigned to you yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  When an administrator assigns a campus issue to you, it will show up here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead>
                    <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-3 pl-3">ID</th>
                      <th className="py-2.5 pr-3">Title</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3">Location</th>
                      <th className="py-2.5 pr-3">Priority</th>
                      <th className="py-2.5 pr-3">Assigned</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {tasks.slice(0, 5).map((item) => (
                      <tr key={item.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-3 pl-3 text-xs font-bold text-[#0F172A]">
                          {item.displayId}
                        </td>
                        <td className="max-w-[160px] py-3 pr-3 font-medium text-[#0F172A]">
                          <p className="truncate">{item.title}</p>
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-600">
                          {item.category}
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-600">
                          {item.building} · {item.roomNumber}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge label={item.priority} />
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-500">
                          {item.assignedDate}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge label={item.status} />
                        </td>
                        <td className="py-3 pr-3 text-right">
                          <button
                            type="button"
                            onClick={() => openTaskDetail(item.id)}
                            className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-[#0D9488] hover:text-white"
                          >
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

          <SpotlightCard
            theme="light"
            spotlightColor="#0D9488"
            intensity={0.1}
            spotlightSize={220}
            borderGlow={0.35}
            className="rounded-2xl border border-[#CBD5E1]/70 bg-white p-6 shadow-xs xl:col-span-3"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-[#10B981]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Update Progress
                </h2>
                <p className="text-[11px] text-slate-500">
                  Add work notes and update status
                </p>
              </div>
            </div>

            <form onSubmit={handleRequestQuickUpdate} className="mt-4 space-y-3">
              {quickError && <AlertBanner variant="error" message={quickError} />}
              {quickSuccess && (
                <AlertBanner variant="success" message={quickSuccess} />
              )}

              <div>
                <label
                  htmlFor="quick-task-select"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Active Task
                </label>
                <select
                  id="quick-task-select"
                  value={currentQuickTask?.id || ''}
                  onChange={(e) => setSelectedQuickTaskId(e.target.value)}
                  disabled={activeTasks.length === 0 || isUpdating}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                >
                  {activeTasks.length === 0 ? (
                    <option value="">All tasks completed</option>
                  ) : (
                    activeTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.displayId} · {t.roomNumber}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quick-work-note"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Work / Resolution Note
                </label>
                <textarea
                  id="quick-work-note"
                  rows={3}
                  value={quickNote}
                  onChange={(e) => {
                    setQuickNote(e.target.value)
                    if (quickError) setQuickError('')
                  }}
                  placeholder="Enter work or resolution note..."
                  disabled={activeTasks.length === 0 || isUpdating}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-status-select"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Select Status
                </label>
                <select
                  id="quick-status-select"
                  value={quickStatus}
                  onChange={(e) => setQuickStatus(e.target.value)}
                  disabled={activeTasks.length === 0 || isUpdating}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved (Completed)</option>
                </select>
              </div>

              <Button
                type="submit"
                fullWidth
                size="sm"
                loading={isUpdating}
                disabled={activeTasks.length === 0}
              >
                {isUpdating ? 'Updating...' : 'Update Status'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </form>
          </SpotlightCard>

          <SpotlightCard
            theme="light"
            spotlightColor="#14B8A6"
            intensity={0.14}
            spotlightSize={220}
            borderGlow={0.45}
            className="flex flex-col justify-between rounded-2xl border border-[#BAE6FD]/80 bg-gradient-to-b from-[#EFF6FF] via-[#F0FDFA] to-[#E0F2FE] p-6 text-center shadow-xs xl:col-span-3"
          >
            <div className="space-y-2.5">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#14B8A6] text-white shadow-sm">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-xl font-extrabold text-[#0F172A]">Great Work!</h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Your efforts help create a better campus for everyone.
              </p>
              <p className="pt-1 text-xs font-bold text-[#0D9488]">
                {completedTasks.length} completed in current log
              </p>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-white bg-white/80">
              <img
                src={campusBuildingImg}
                alt="Campus academic building maintained by staff"
                className="h-24 w-full object-cover"
              />
            </div>
          </SpotlightCard>
        </section>
      </AnimatedContent>

      {/* Work History Section */}
      <section className="rounded-2xl border border-[#CBD5E1]/70 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#0D9488]">
              <History className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Recent Work History ({completedTasks.length})
              </h2>
              <p className="text-xs text-slate-500">
                Previously completed maintenance repairs
              </p>
            </div>
          </div>

          <Link
            to="/staff/completed"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
          >
            View All Completed
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {completedTasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
            No completed tasks recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3 pl-3">Complaint ID</th>
                  <th className="py-2.5 pr-3">Issue Title</th>
                  <th className="py-2.5 pr-3">Location</th>
                  <th className="py-2.5 pr-3">Completion Date</th>
                  <th className="py-2.5 pr-3">Final Status</th>
                  <th className="py-2.5 pr-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {completedTasks.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-3 pl-3 text-xs font-bold text-[#0F172A]">
                      {item.displayId}
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#0F172A]">
                      {item.title}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">
                      {item.building} · {item.roomNumber}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-500">
                      {item.completionDate || item.assignedDate}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge label={item.status} />
                    </td>
                    <td className="py-3 pr-3 text-right">
                      <button
                        type="button"
                        onClick={() => openTaskDetail(item.id)}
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
      </section>

      {confirmOpen && currentQuickTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="quick-confirm-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  id="quick-confirm-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {quickStatus === 'Resolved'
                    ? 'Confirm Task Resolution'
                    : 'Confirm Status Update'}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Update{' '}
                  <span className="font-semibold text-[#0F172A]">
                    {currentQuickTask.displayId}
                  </span>{' '}
                  to{' '}
                  <span className="font-semibold text-[#0D9488]">
                    {quickStatus}
                  </span>
                  ?
                </p>
              </div>
            </div>

            {quickNote.trim() && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-slate-700">
                <span className="font-semibold text-[#0F172A]">
                  {quickStatus === 'Resolved'
                    ? 'Final Resolution Note: '
                    : 'Work Note: '}
                </span>
                {quickNote.trim()}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={handleConfirmQuickUpdate}>
                {quickStatus === 'Resolved'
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
