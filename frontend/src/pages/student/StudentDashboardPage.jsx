import {
  ArrowRight,
  BarChart2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  ListChecks,
  Megaphone,
  RefreshCw,
  Settings,
  UserCheck,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import campusHeroImg from '../../assets/campus-modern-1.jpg'
import { AlertBanner } from '../../components/common/AlertBanner'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import AnimatedContent from '../../components/reactbits/AnimatedContent'
import CountUp from '../../components/reactbits/CountUp'
import ShinyText from '../../components/reactbits/ShinyText'
import { usePrefersReducedMotion } from '../../components/reactbits/usePrefersReducedMotion'
import { ComplaintDonutChart } from '../../components/student/ComplaintDonutChart'
import { SmartAiCard } from '../../components/student/SmartAiCard'
import { Magnetic } from '../../components/ui/Magnetic'
import { Spotlight } from '../../components/ui/Spotlight'
import { useAuth } from '../../context/authContextObject'
import { SAMPLE_STUDENT_PROFILE } from '../../data/studentSampleData'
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

/**
 * Student Dashboard (Panel 1) connected to real Supabase `public.issues` records.
 */
export function StudentDashboardPage() {
  const prefersReducedMotion = usePrefersReducedMotion()
  const { profile, user } = useAuth()
  const studentId = user?.id ?? null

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
            error: formatDbError(err, 'Failed to load your complaints.'),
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
      .channel(`student-dashboard-${studentId}`)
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
        error: formatDbError(err, 'Failed to load your complaints.'),
      })
    }
  }, [studentId])

  const loading = Boolean(studentId && issuesState.resolvedUserId !== studentId)
  const complaints =
    studentId && issuesState.resolvedUserId === studentId ? issuesState.items : []
  const loadError =
    studentId && issuesState.resolvedUserId === studentId ? issuesState.error : ''

  const totalCount = complaints.length
  const pendingCount = complaints.filter(
    (c) => c.status === 'Submitted' || c.status === 'Assigned',
  ).length
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress',
  ).length
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length

  const statCards = [
    {
      label: 'Total Complaints',
      value: totalCount,
      icon: ListChecks,
      iconStyle: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
    },
    {
      label: 'Pending',
      value: pendingCount,
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-500 ring-1 ring-amber-100',
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: Settings,
      iconStyle: 'bg-cyan-50 text-[#0D9488] ring-1 ring-cyan-100',
    },
    {
      label: 'Resolved',
      value: resolvedCount,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-[#10B981] ring-1 ring-emerald-100',
    },
  ]

  const donutSegments = [
    { label: 'Pending', count: pendingCount, color: '#F59E0B' },
    { label: 'In Progress', count: inProgressCount, color: '#38BDF8' },
    { label: 'Resolved', count: resolvedCount, color: '#10B981' },
  ]

  const quickActions = [
    {
      label: 'Submit Complaint',
      to: '/student/submit-complaint',
      icon: FilePlus2,
      cardBg: 'bg-[#E6F7F5] hover:bg-[#D5F2EE] border-teal-100',
      iconBg: 'bg-[#0D9488] text-white',
    },
    {
      label: 'Track Status',
      to: '/student/complaints',
      icon: BarChart2,
      cardBg: 'bg-[#EFF6FF] hover:bg-blue-100/70 border-blue-100',
      iconBg: 'bg-blue-600 text-white',
    },
    {
      label: 'My Complaints',
      to: '/student/complaints',
      icon: ClipboardList,
      cardBg: 'bg-[#FFF7ED] hover:bg-orange-100/70 border-orange-100',
      iconBg: 'bg-amber-500 text-white',
    },
    {
      label: 'Update Profile',
      to: '/student/profile',
      icon: UserCheck,
      cardBg: 'bg-[#F1F5F9] hover:bg-slate-200/70 border-slate-200',
      iconBg: 'bg-slate-700 text-white',
    },
  ]

  const resolvedDisplayName =
    profile?.full_name || user?.email?.split('@')[0] || SAMPLE_STUDENT_PROFILE.fullName
  const firstName = resolvedDisplayName.split(' ')[0]
  const recentComplaints = complaints.slice(0, 5)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Student Campus Banner */}
        <AnimatedContent
          distance={prefersReducedMotion ? 0 : 20}
          duration={prefersReducedMotion ? 0 : 0.55}
          initialOpacity={prefersReducedMotion ? 1 : 0}
          trigger="load"
        >
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#103448] to-[#0D9488] text-white shadow-[0_12px_32px_-8px_rgba(13,148,136,0.28)]">
            <img
              src={campusHeroImg}
              alt="Sunlit university campus building with green lawn"
              className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-90 md:w-3/5"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0E3144]/90 via-45% to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent md:hidden"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col justify-between gap-6 px-6 py-8 sm:px-9 sm:py-10 md:flex-row md:items-end">
              <div className="max-w-xl space-y-3">
                <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
                  Welcome back,{' '}
                  <ShinyText
                    text={`${firstName}!`}
                    color="#2DD4BF"
                    shineColor="#FFFFFF"
                    speed={3.2}
                    disabled={prefersReducedMotion}
                  />
                </h1>
                <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  Together for a better campus — submit issues in seconds and
                  track every resolution step.
                </p>
                <div className="pt-2">
                  <Magnetic>
                    <Link
                      to="/student/submit-complaint"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0F766E]"
                    >
                      Submit New Complaint
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Magnetic>
                </div>
              </div>

              <div className="hidden items-center gap-3 self-end rounded-2xl border border-white/80 bg-white px-4 py-3 text-[#0F172A] shadow-lg sm:inline-flex">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0D9488]">
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">Your Campus</p>
                  <p className="text-[11px] font-semibold text-[#0D9488]">
                    Your Voice
                  </p>
                </div>
              </div>
            </div>
          </section>
        </AnimatedContent>

        {loadError && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <AlertBanner variant="error" message={loadError} className="flex-1" />
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* 4 Airy Horizontal Stat Pills */}
        <section
          aria-label="Student complaint statistics"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_4px_18px_-4px_rgba(15,23,42,0.04)] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#0D9488]/40"
              >
                <Spotlight size={200} color="rgba(13, 148, 136, 0.14)" />
                <span
                  className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconStyle}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="relative z-10">
                  <p className="text-xs font-semibold text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-[#0F172A]">
                    {loading ? (
                      '—'
                    ) : (
                      <CountUp
                        key={`${card.label}-${card.value}`}
                        to={card.value}
                        duration={prefersReducedMotion ? 0 : 1.1}
                        trigger="load"
                      />
                    )}
                  </p>
                </div>
              </div>
            )
          })}
        </section>

        {/* 50/50 Core Student Focus: Donut Overview + AI Analysis */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ComplaintDonutChart segments={donutSegments} periodLabel="All Time" />
          </div>
          <div className="lg:col-span-6">
            <SmartAiCard />
          </div>
        </section>

        {/* Recent Complaints + Quick Actions */}
        <AnimatedContent
          distance={prefersReducedMotion ? 0 : 24}
          duration={prefersReducedMotion ? 0 : 0.55}
          initialOpacity={prefersReducedMotion ? 1 : 0}
          trigger="scroll"
        >
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] lg:col-span-7">
              <Spotlight size={280} color="rgba(13, 148, 136, 0.1)" />
              <div className="relative z-10 flex items-center justify-between gap-2 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
                    <ClipboardList
                      className="h-4 w-4 text-[#0D9488]"
                      aria-hidden="true"
                    />
                  </span>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Recent Complaints
                  </h2>
                </div>
                <Link
                  to="/student/complaints"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {loading ? (
                <div className="py-12 text-center">
                  <LoadingSpinner label="Loading your complaints..." />
                </div>
              ) : recentComplaints.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    No complaints submitted yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Report your first campus maintenance issue to start tracking updates.
                  </p>
                  <Link
                    to="/student/submit-complaint"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Submit Complaint
                  </Link>
                </div>
              ) : (
                <div className="relative z-10 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                        <th className="py-2.5 pr-3 pl-3">ID</th>
                        <th className="py-2.5 pr-3">Title</th>
                        <th className="py-2.5 pr-3">Category</th>
                        <th className="py-2.5 pr-3">Priority</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 pr-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {recentComplaints.map((complaint) => (
                        <tr
                          key={complaint.id}
                          className="transition-colors hover:bg-[#F8FAFC]"
                        >
                          <td className="py-3 pr-3 pl-3 text-xs font-semibold text-slate-500">
                            {complaint.displayId}
                          </td>
                          <td className="py-3 pr-3 font-medium text-[#0F172A]">
                            <Link
                              to={`/student/complaints?id=${complaint.id}`}
                              className="hover:text-[#0D9488] hover:underline"
                            >
                              {complaint.title}
                            </Link>
                          </td>
                          <td className="py-3 pr-3 text-slate-600">
                            {complaint.category}
                          </td>
                          <td
                            className={`py-3 pr-3 font-semibold ${
                              PRIORITY_COLORS[complaint.priority] || 'text-slate-700'
                            }`}
                          >
                            {complaint.priority}
                          </td>
                          <td className="py-3 pr-3">
                            <StatusBadge label={complaint.status} />
                          </td>
                          <td className="py-3 pr-3 text-xs text-slate-500">
                            {complaint.date}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] lg:col-span-5">
              <Spotlight size={240} color="rgba(13, 148, 136, 0.12)" />
              <div className="relative z-10 mb-4 flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0F172A]">
                  Quick Actions
                </h2>
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  const content = (
                    <div className="flex flex-col items-center gap-2.5 text-center">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${action.iconBg}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs leading-tight font-semibold text-[#0F172A]">
                        {action.label}
                      </span>
                    </div>
                  )

                  return (
                    <Link
                      key={action.label}
                      to={action.to}
                      className={`flex items-center justify-center rounded-xl border p-4 transition-colors ${action.cardBg}`}
                    >
                      {content}
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        </AnimatedContent>
      </div>
    </DashboardLayout>
  )
}
