import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import campusBuildingImg from '../../assets/campus-building.jpg'
import { AlertBanner } from '../../components/common/AlertBanner'
import { AdminComplaintsTable } from '../../components/admin/AdminComplaintsTable'
import BlurText from '../../components/reactbits/BlurText'
import CountUp from '../../components/reactbits/CountUp'
import Particles from '../../components/reactbits/Particles'
import ScrollReveal from '../../components/reactbits/ScrollReveal'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { usePrefersReducedMotion } from '../../components/reactbits/usePrefersReducedMotion'
import { Tilt } from '../../components/ui/Tilt'
import { useAdminSample } from '../../context/adminSampleContextObject'

/**
 * Admin Dashboard Overview (Panel 2) using official React Bits BlurText, Particles,
 * SpotlightCard (light + dark), CountUp, and ScrollReveal.
 */
export function AdminOverviewPage() {
  const prefersReducedMotion = usePrefersReducedMotion()
  const { complaints, staffList, loading, error, refreshComplaints } =
    useAdminSample()

  const totalCount = complaints.length
  const pendingCount = complaints.filter((c) => c.status === 'Submitted').length
  const assignedCount = complaints.filter((c) => c.status === 'Assigned').length
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress',
  ).length
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length
  const highPriorityCount = complaints.filter(
    (c) =>
      c.priority === 'High' ||
      c.priority === 'Urgent' ||
      c.priority === 'Critical',
  ).length

  const handledCount = totalCount - pendingCount
  const campusHealthPct =
    totalCount > 0 ? Math.round((handledCount / totalCount) * 100) : 0

  const statCards = [
    {
      label: 'Total Complaints',
      trend: 'Logged',
      trendClass: 'text-blue-600',
      value: totalCount,
      icon: ClipboardList,
      iconStyle: 'bg-blue-50 text-blue-600',
      spot: '#3B82F6',
    },
    {
      label: 'Pending Review',
      trend: 'Submitted',
      trendClass: 'text-amber-600',
      value: pendingCount,
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-500',
      spot: '#F59E0B',
    },
    {
      label: 'Assigned',
      trend: 'Active',
      trendClass: 'text-purple-600',
      value: assignedCount,
      icon: UserCheck,
      iconStyle: 'bg-purple-50 text-purple-600',
      spot: '#8B5CF6',
    },
    {
      label: 'In Progress',
      trend: 'Working',
      trendClass: 'text-sky-600',
      value: inProgressCount,
      icon: Settings,
      iconStyle: 'bg-sky-50 text-sky-600',
      spot: '#0EA5E9',
    },
    {
      label: 'Resolved',
      trend: 'Closed',
      trendClass: 'text-emerald-600',
      value: resolvedCount,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-[#10B981]',
      spot: '#10B981',
    },
    {
      label: 'High Priority',
      trend: 'Urgent',
      trendClass: 'text-[#DC2626]',
      value: highPriorityCount,
      icon: AlertTriangle,
      iconStyle: 'bg-red-50 text-[#DC2626]',
      spot: '#DC2626',
    },
  ]

  const activeCountsByStaff = complaints.reduce((acc, item) => {
    if (item.assignedStaffId && item.status !== 'Resolved') {
      acc[item.assignedStaffId] = (acc[item.assignedStaffId] || 0) + 1
    }
    return acc
  }, {})

  const healthRadius = 42
  const healthCircumference = 2 * Math.PI * healthRadius
  const healthDashOffset =
    healthCircumference - (campusHealthPct / 100) * healthCircumference

  return (
    <div className="space-y-6">
      {/* Executive Command-Center Hero with subtle ambient Particles */}
      <section className="relative overflow-hidden rounded-2xl bg-[#091322] text-white shadow-[0_14px_34px_-8px_rgba(9,19,34,0.34)]">
        <img
          src={campusBuildingImg}
          alt="Modern campus academic architecture"
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-70 md:w-3/5"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#091322] via-[#091322]/95 via-45% to-[#091322]/40"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#091322]/90 via-transparent to-[#091322]/35 md:hidden"
          aria-hidden="true"
        />

        {/* Official React Bits WebGL Particles (Admin command ambiance only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
        >
          <Particles
            particleCount={45}
            particleSpread={10}
            speed={0.07}
            particleColors={['#14B8A6', '#5EEAD4', '#38BDF8']}
            alphaParticles
            particleBaseSize={85}
            glow={0.6}
            twinkle={0.3}
            hoverEffect="parallax"
            clickBurst={false}
            paused={prefersReducedMotion}
          />
        </div>

        <svg
          viewBox="0 0 360 120"
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-0 hidden h-32 w-88 opacity-65 lg:block"
        >
          <path
            d="M0 100 Q 50 90, 95 68 T 185 56 T 275 30 T 360 14 L 360 120 L 0 120 Z"
            fill="rgba(20, 184, 166, 0.22)"
          />
          <path
            d="M0 100 Q 50 90, 95 68 T 185 56 T 275 30 T 360 14"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative z-10 px-6 py-8 sm:px-9 sm:py-10">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-md border border-teal-500/30 bg-[#0F2138] px-3 py-1 text-[11px] font-bold tracking-widest text-[#5EEAD4] uppercase">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Operations Command · Live Database
            </div>

            <h1 className="text-3xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl">
              <BlurText
                text="Welcome back, Admin!"
                delay={110}
                animateBy="words"
                direction="top"
                stepDuration={0.35}
                blur={8}
                distance={24}
                trigger="load"
              />
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Manage complaints. Ensure a better campus across all facilities.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0F766E]"
              >
                View All Complaints
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/admin/pending"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-[#0F2138]/90 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-slate-400"
              >
                Pending Review ({pendingCount})
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Command Analytics Grid: 3x2 White KPI SpotlightCards + Dark Navy Campus Health Card */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <AlertBanner variant="error" message={error} className="flex-1" />
          <button
            type="button"
            onClick={refreshComplaints}
            className="shrink-0 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            Retry
          </button>
        </div>
      )}

      <section
        aria-label="Admin command metrics and campus health"
        className="grid gap-5 lg:grid-cols-12"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-8">
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <SpotlightCard
                key={card.label}
                theme="light"
                spotlightColor={card.spot}
                intensity={0.14}
                spotlightSize={210}
                borderGlow={0.45}
                className="rounded-xl border border-[#CBD5E1]/70 bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconStyle}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-500">
                      {card.label}
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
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
                      </span>
                      <span className={`text-[11px] font-bold ${card.trendClass}`}>
                        {card.trend}
                      </span>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            )
          })}
        </div>

        {/* Full-Height Dark Navy Campus Health Analytics Tilt + SpotlightCard */}
        <Tilt rotationFactor={3.5} className="lg:col-span-4">
          <SpotlightCard
            theme="dark"
            spotlightColor="#14B8A6"
            intensity={0.22}
            spotlightSize={260}
            borderGlow={0.7}
            className="h-full rounded-2xl border border-slate-800 bg-gradient-to-br from-[#091322] via-[#0F223A] to-[#0B3945] p-6 text-white shadow-[0_10px_28px_-6px_rgba(9,19,34,0.34)]"
          >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold tracking-tight text-white">
                Campus Health
              </h2>
              <Link
                to="/admin/analytics"
                aria-label="Open full analytics"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:bg-[#0D9488]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="my-4 flex items-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={healthRadius}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.2)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={healthRadius}
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={healthCircumference}
                    strokeDashoffset={healthDashOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-lg font-extrabold text-white">
                  <CountUp
                    to={campusHealthPct}
                    suffix="%"
                    duration={prefersReducedMotion ? 0 : 1.2}
                    trigger="load"
                  />
                </span>
              </div>

              <div className="space-y-0.5">
                <p className="text-base font-bold text-white">
                  {campusHealthPct >= 60 ? 'On Track' : 'Needs Triage'}
                </p>
                <p className="text-xs text-[#94A3B8]">
                  {handledCount} of {totalCount} complaints triaged
                </p>
                <p className="pt-1 text-xs font-semibold text-[#2DD4BF]">
                  {resolvedCount} resolved overall
                </p>
              </div>
            </div>

            <svg viewBox="0 0 240 40" className="h-9 w-full" aria-hidden="true">
              <path
                d="M0 32 Q 40 26, 75 24 T 150 16 T 240 5 L 240 40 L 0 40 Z"
                fill="rgba(20, 184, 166, 0.2)"
              />
              <path
                d="M0 32 Q 40 26, 75 24 T 150 16 T 240 5"
                fill="none"
                stroke="#2DD4BF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          </SpotlightCard>
        </Tilt>
      </section>

      {/* Complaint Management Queue */}
      <AdminComplaintsTable title="Recent Complaints" pageSize={5} />

      {/* Staff Workload Snapshot with official ScrollReveal heading */}
      <section className="rounded-2xl border border-[#CBD5E1]/70 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Users className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            </span>
            <ScrollReveal
              mode="enter"
              enableBlur={!prefersReducedMotion}
              blurStrength={4}
              baseOpacity={prefersReducedMotion ? 1 : 0.15}
              duration={prefersReducedMotion ? 0 : 0.6}
              stagger={0.04}
              textClassName="text-base font-bold text-[#0F172A]"
            >
              Maintenance Staff Workload Snapshot
            </ScrollReveal>
          </div>
          <Link
            to="/admin/staff"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
          >
            Manage Staff
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {staffList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-8 text-center text-xs text-slate-500">
            No maintenance staff profiles registered yet. Provision staff accounts in Supabase to view workload distribution.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {staffList.map((staff) => {
              const activeCount = activeCountsByStaff[staff.id] || 0
              const pct = Math.min(
                100,
                Math.round((activeCount / staff.maxCapacity) * 100),
              )
              return (
                <div
                  key={staff.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#091322] text-xs font-bold text-white">
                        {staff.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0F172A]">
                          {staff.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {staff.department}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Staff
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Active tasks</span>
                      <span className="font-semibold text-[#0F172A]">
                        {activeCount} / {staff.maxCapacity}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#0D9488]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
