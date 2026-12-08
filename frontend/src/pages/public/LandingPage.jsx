import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Gauge,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import campusBuildingImg from '../../assets/campus-building.jpg'
import campusLectureHallImg from '../../assets/campus-lecture-hall.jpg'
import campusHeroImg from '../../assets/campus-modern-1.jpg'
import { PageContainer } from '../../components/common/PageContainer'
import { SectionHeading } from '../../components/common/SectionHeading'
import { StatusBadge } from '../../components/common/StatusBadge'
import AnimatedContent from '../../components/reactbits/AnimatedContent'
import BlurText from '../../components/reactbits/BlurText'
import Particles from '../../components/reactbits/Particles'
import ScrollReveal from '../../components/reactbits/ScrollReveal'
import ShinyText from '../../components/reactbits/ShinyText'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { usePrefersReducedMotion } from '../../components/reactbits/usePrefersReducedMotion'
import { Magnetic } from '../../components/ui/Magnetic'
import { ShineBorder } from '../../components/ui/ShineBorder'
import { PublicLayout } from '../../layouts/PublicLayout'

const PREVIEW_ISSUES = [
  {
    id: 1,
    title: 'AC not working in C-204',
    category: 'Electrical',
    priority: 'High',
    priorityColor: 'text-[#DC2626]',
    status: 'In Progress',
  },
  {
    id: 2,
    title: 'Water leakage in washroom',
    category: 'Plumbing',
    priority: 'Medium',
    priorityColor: 'text-[#D97706]',
    status: 'Assigned',
  },
  {
    id: 3,
    title: 'Projector not working',
    category: 'Equipment',
    priority: 'Low',
    priorityColor: 'text-[#16A34A]',
    status: 'Resolved',
  },
]

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Submit a campus issue',
    description:
      'Students report maintenance problems with title, description, building, room number, and optional photos.',
    icon: FilePlus2,
    iconBg: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
    accentLine: 'bg-blue-500',
  },
  {
    step: '02',
    title: 'AI analyzes the complaint',
    description:
      'Gemini AI summarizes the report, classifies the category, detects priority, and suggests the right department.',
    icon: Sparkles,
    iconBg: 'bg-amber-50 text-amber-500 ring-1 ring-amber-100',
    accentLine: 'bg-amber-400',
  },
  {
    step: '03',
    title: 'Admin assigns maintenance staff',
    description:
      'Administrators review AI recommendations, confirm the department, and assign an available staff member.',
    icon: UserCheck,
    iconBg: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
    accentLine: 'bg-violet-500',
  },
  {
    step: '04',
    title: 'Track the resolution',
    description:
      'Maintenance staff update work progress and remarks while students track every milestone to completion.',
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    accentLine: 'bg-[#0D9488]',
  },
]

const CORE_FEATURES = [
  {
    tag: 'AI Triage',
    title: 'Smart complaint classification',
    description:
      'Automatically organizes incoming campus reports into clear categories such as Electrical, Plumbing, Equipment, or Sanitation.',
    icon: Sparkles,
    iconBox: 'bg-blue-50 text-blue-600',
    spanClass: 'lg:col-span-2',
  },
  {
    tag: 'Urgency Detection',
    title: 'Priority recommendations',
    description:
      'Flags urgent safety or classroom disruptions early by suggesting High, Medium, or Low priority levels for review.',
    icon: Gauge,
    iconBox: 'bg-amber-50 text-amber-500',
    spanClass: 'lg:col-span-2',
  },
  {
    tag: 'Unified Workspace',
    title: 'Centralized complaint management',
    description:
      'Replaces scattered calls and informal chats with one structured database searchable by building, category, and status.',
    icon: LayoutGrid,
    iconBox: 'bg-violet-50 text-violet-600',
    spanClass: 'lg:col-span-2',
  },
  {
    tag: 'Clear Ownership',
    title: 'Staff assignment',
    description:
      'Connects each complaint to the suggested campus department so administrators can assign maintenance staff and balance workloads.',
    icon: Users,
    iconBox: 'bg-teal-50 text-[#0D9488]',
    spanClass: 'lg:col-span-3',
  },
  {
    tag: 'Full Visibility',
    title: 'Transparent complaint tracking',
    description:
      'Maintains a complete timeline of status transitions and staff resolution remarks from initial report through completion.',
    icon: ClipboardCheck,
    iconBox: 'bg-emerald-50 text-emerald-600',
    spanClass: 'lg:col-span-3',
  },
]

const USER_ROLES = [
  {
    role: 'Students',
    accessLabel: 'Public Registration',
    summary: 'Report campus issues and track resolution progress.',
    icon: FilePlus2,
    iconStyle: 'bg-blue-50 text-blue-600',
    borderAccent: 'border-t-blue-500',
    capabilities: [
      'Register and sign in with a student account',
      'Submit issues with building, room, and photo details',
      'Track live status milestones and maintenance notes',
    ],
  },
  {
    role: 'Administrators',
    accessLabel: 'Admin Provisioned',
    summary: 'Oversee complaints, review AI insights, and assign teams.',
    icon: ShieldCheck,
    iconStyle: 'bg-violet-50 text-violet-600',
    borderAccent: 'border-t-[#0F172A]',
    capabilities: [
      'Review all campus complaints and AI triage insights',
      'Confirm or adjust suggested maintenance departments',
      'Assign maintenance staff and monitor campus analytics',
    ],
  },
  {
    role: 'Maintenance Staff',
    accessLabel: 'Admin Provisioned',
    summary: 'Execute assigned repairs and update work status.',
    icon: Wrench,
    iconStyle: 'bg-emerald-50 text-[#0D9488]',
    borderAccent: 'border-t-[#0D9488]',
    capabilities: [
      'Access only complaints assigned to their queue',
      'Inspect building, room location, and uploaded photos',
      'Update status to In Progress or Resolved with remarks',
    ],
  },
]

/**
 * CAMPORA public landing page styled to match the approved CAMPORA visual language.
 */
export function LandingPage() {
  const location = useLocation()
  const heroRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  const { scrollYProgress: pageScrollProgress } = useScroll()
  const smoothProgress = useSpring(pageScrollProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const heroTextY = useTransform(
    heroScrollProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 56],
  )
  const heroTextOpacity = useTransform(
    heroScrollProgress,
    [0, 0.75],
    prefersReducedMotion ? [1, 1] : [1, 0.25],
  )
  const heroMediaY = useTransform(
    heroScrollProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -48],
  )
  const floatingCardY = useTransform(
    heroScrollProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -76],
  )

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '')
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [location.hash])

  return (
    <PublicLayout>
      {/* Fixed top scroll-progress bar */}
      {!prefersReducedMotion ? (
        <motion.div
          className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-1 origin-left bg-gradient-to-r from-[#14B8A6] via-[#0D9488] to-sky-400"
          style={{ scaleX: smoothProgress }}
          aria-hidden="true"
        />
      ) : null}

      {/* Full-bleed Open Hero Canvas with Scroll Parallax & Curved Bottom Transition */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#0F172A] pt-10 pb-24 text-white sm:pt-14 sm:pb-28 lg:pt-16 lg:pb-32"
      >
        {/* Ambient radial depth & React Bits Particles */}
        <div
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#0D9488]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-10 bottom-10 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />
        {!prefersReducedMotion ? (
          <Particles
            particleCount={48}
            particleSpread={9}
            speed={0.07}
            particleColors={['#14B8A6', '#94A3B8', '#FFFFFF']}
            alphaParticles
            particleBaseSize={58}
            hoverEffect="parallax"
            clickBurst={false}
            className="pointer-events-none opacity-65"
          />
        ) : null}

        <PageContainer className="relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Open Left Typography Column (moves with gentle scroll parallax) */}
            <motion.div
              style={{ y: heroTextY, opacity: heroTextOpacity }}
              className="space-y-6 lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#1E293B]/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-200">
                <span
                  className="h-2 w-2 rounded-full bg-[#14B8A6]"
                  aria-hidden="true"
                />
                CAMPORA · Smart Campus Issue Intelligence
              </div>

              <h1 className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[68px] lg:leading-[1.03]">
                <BlurText
                  text="Fix Campus"
                  animateBy="words"
                  direction="top"
                  delay={80}
                  stepDuration={0.35}
                  blur={prefersReducedMotion ? 0 : 10}
                  distance={prefersReducedMotion ? 0 : 32}
                  trigger="load"
                  className="block"
                />
                <span className="mt-1 block">
                  <ShinyText
                    text="Issues Faster."
                    color="#2DD4BF"
                    shineColor="#FFFFFF"
                    speed={3.2}
                    disabled={prefersReducedMotion}
                  />
                </span>
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
                AI-powered reporting, instant admin triage, and transparent
                maintenance tracking built for modern universities.
              </p>

              <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:items-center">
                <Magnetic>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0D9488]/25 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnetic>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-500/70 bg-[#1E293B]/85 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-[#1E293B] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
                >
                  Login
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                  Students
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                  Administrators
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                  Maintenance Staff
                </span>
              </div>
            </motion.div>

            {/* Right Asymmetric Campus Composition with Layered Scroll Parallax */}
            <div className="relative lg:col-span-5">
              <motion.div style={{ y: heroMediaY }} className="relative">
                <div className="overflow-hidden rounded-[2.25rem] rounded-tl-[5.5rem] border border-white/15 bg-[#1E293B] shadow-2xl shadow-black/40">
                  <img
                    src={campusHeroImg}
                    alt="Sunlit modern university campus building with green lawn and trees"
                    className="h-72 w-full object-cover object-center sm:h-88 lg:h-[390px]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>

                {/* Top-right floating status chip */}
                <div className="absolute -top-4 right-3 hidden items-center gap-2 rounded-full border border-white/15 bg-[#1E293B]/95 px-4 py-2 text-xs font-semibold text-slate-100 shadow-lg sm:inline-flex">
                  <Building2 className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                  Centralized Campus Hub
                </div>
              </motion.div>

              {/* Bottom-left overlapping live telemetry card with deeper parallax */}
              <motion.div
                style={{ y: floatingCardY }}
                className="relative z-20 mx-3 -mt-12 rounded-2xl border border-white/15 bg-[#1E293B]/95 p-4 shadow-xl backdrop-blur-sm sm:-ml-6 sm:max-w-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#2DD4BF] uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Live AI Triage
                  </span>
                  <span className="rounded-full bg-[#0D9488]/20 px-2 py-0.5 text-[10px] font-bold text-[#2DD4BF]">
                    Active
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-white">
                  Block C AC &amp; Electrical Synced
                </p>
                <p className="mt-0.5 text-xs text-slate-300">
                  Auto-routed to Electrical Team · Priority High
                </p>
              </motion.div>
            </div>
          </div>
        </PageContainer>

        {/* Smooth Curved Architectural Transition into Page Surface */}
        <div
          className="pointer-events-none absolute right-0 -bottom-px left-0 z-10 overflow-hidden leading-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-full sm:h-16 lg:h-20"
            preserveAspectRatio="none"
          >
            <path
              d="M0 32C280 86 640 86 960 44C1180 15 1340 8 1440 24V84H0V32Z"
              fill="#F1F5F9"
            />
          </svg>
        </div>
      </section>

      {/* Overlapping Live Lifecycle Preview Cards */}
      <section className="relative z-20 -mt-10 pb-14 sm:-mt-12 sm:pb-16">
        <PageContainer className="space-y-6">
          {/* SaaS Preview Cards Row */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recent Issues Table Preview */}
            <AnimatedContent
              distance={prefersReducedMotion ? 0 : 40}
              duration={prefersReducedMotion ? 0 : 0.7}
              blur={prefersReducedMotion ? 0 : 4}
              trigger="scroll"
              className="lg:col-span-7"
            >
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
                    <ClipboardCheck className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Live Complaint Lifecycle Preview
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#0D9488]">
                  Submitted → Assigned → In Progress → Resolved
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-3 pl-3">#</th>
                      <th className="py-2.5 pr-3">Issue</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3">Priority</th>
                      <th className="py-2.5 pr-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {PREVIEW_ISSUES.map((issue) => (
                      <tr key={issue.id} className="text-slate-700">
                        <td className="py-3 pr-3 pl-3 text-xs font-medium text-slate-400">
                          {issue.id}
                        </td>
                        <td className="py-3 pr-3 font-medium text-[#0F172A]">
                          {issue.title}
                        </td>
                        <td className="py-3 pr-3 text-slate-600">{issue.category}</td>
                        <td className={`py-3 pr-3 font-semibold ${issue.priorityColor}`}>
                          {issue.priority}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge label={issue.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </AnimatedContent>

            {/* Smart AI Analysis Card + Campus Preview */}
            <AnimatedContent
              distance={prefersReducedMotion ? 0 : 40}
              duration={prefersReducedMotion ? 0 : 0.7}
              delay={prefersReducedMotion ? 0 : 0.12}
              blur={prefersReducedMotion ? 0 : 4}
              trigger="scroll"
              className="lg:col-span-5"
            >
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#BAE6FD]/80 bg-gradient-to-br from-[#EFF6FF] via-[#F0FDFA] to-[#E0F2FE] p-6 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)]">
              <ShineBorder
                borderWidth={1.5}
                duration={16}
                shineColor={['#0D9488', '#38BDF8', '#14B8A6']}
              />
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#0F172A] ring-1 ring-sky-200">
                  <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                  Smart AI Analysis
                </div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Automated triage before admin review
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Gemini AI reads every submitted issue description to classify the
                  category, recommend urgency, and suggest the right maintenance
                  department.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-xl border border-white/80 bg-white/90 p-3 shadow-xs">
                <img
                  src={campusBuildingImg}
                  alt="University academic building block"
                  className="h-16 w-24 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold text-[#0D9488] uppercase">
                    Building &amp; Room Context
                  </p>
                  <p className="truncate text-sm font-semibold text-[#0F172A]">
                    Academic Block C · Room C-204
                  </p>
                  <p className="text-xs text-slate-500">
                    Photo evidence &amp; department routing attached
                  </p>
                </div>
              </div>
              </div>
            </AnimatedContent>
          </div>
        </PageContainer>
      </section>

      {/* Scroll-Driven Narrative Reveal Band */}
      <section className="border-y border-[#E2E8F0] bg-white/80 py-10 sm:py-12">
        <PageContainer>
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-semibold tracking-widest text-[#0D9488] uppercase">
              Built For Every Campus Building
            </p>
            {prefersReducedMotion ? (
              <p className="mt-3 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl lg:text-3xl">
                Every leak, outage, and repair is captured once, prioritized by AI, and tracked transparently until resolved.
              </p>
            ) : (
              <ScrollReveal
                mode="scrub"
                enableBlur
                baseOpacity={0.2}
                blurStrength={4}
                stagger={0.05}
                containerClassName="mt-3 my-0"
                textClassName="!text-xl sm:!text-2xl lg:!text-3xl font-bold tracking-tight text-[#0F172A] !leading-snug"
              >
                Every leak, outage, and repair is captured once, prioritized by AI, and tracked transparently until resolved.
              </ScrollReveal>
            )}
          </div>
        </PageContainer>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-16 py-14 sm:py-16">
        <PageContainer>
          <AnimatedContent
            distance={prefersReducedMotion ? 0 : 28}
            duration={prefersReducedMotion ? 0 : 0.6}
            trigger="scroll"
          >
            <SectionHeading
              eyebrow="How It Works"
              title="Four structured steps from report to resolution"
              subtitle="Every campus issue moves through a clear, accountable lifecycle across students, administrators, and maintenance teams."
            />
          </AnimatedContent>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon
              return (
                <AnimatedContent
                  key={item.step}
                  distance={prefersReducedMotion ? 0 : 36}
                  duration={prefersReducedMotion ? 0 : 0.65}
                  delay={prefersReducedMotion ? 0 : idx * 0.08}
                  blur={prefersReducedMotion ? 0 : 3}
                  trigger="scroll"
                >
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:-translate-y-1 hover:border-[#0D9488]/40 hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-bold tracking-wider text-white">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                    <div
                      className={`mt-5 h-1 w-12 rounded-full ${item.accentLine} opacity-80 transition-all duration-150 group-hover:w-20`}
                      aria-hidden="true"
                    />
                  </div>
                </AnimatedContent>
              )
            })}
          </div>
        </PageContainer>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-16 border-y border-[#E2E8F0] bg-white py-14 sm:py-16"
      >
        <PageContainer>
          <AnimatedContent
            distance={prefersReducedMotion ? 0 : 28}
            duration={prefersReducedMotion ? 0 : 0.6}
            trigger="scroll"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SectionHeading
                  align="left"
                  eyebrow="Platform Capabilities"
                  title="Built for organized campus maintenance"
                  subtitle="Core tools engineered to replace informal follow-ups with intelligent routing, clear staff ownership, and real-time visibility."
                />
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 shadow-xs">
                  <div className="flex items-center gap-4">
                    <img
                      src={campusLectureHallImg}
                      alt="Modern university lecture hall interior"
                      className="h-24 w-32 shrink-0 rounded-xl object-cover"
                    />
                    <div className="space-y-1">
                      <p className="text-xs font-semibold tracking-wider text-[#0D9488] uppercase">
                        Campus Infrastructure
                      </p>
                      <p className="text-sm font-bold text-[#0F172A]">
                        Classrooms, labs, hostels &amp; corridors
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600">
                        Accurate building and room details help staff resolve issues faster.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedContent>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
            {CORE_FEATURES.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <AnimatedContent
                  key={feature.title}
                  distance={prefersReducedMotion ? 0 : 34}
                  duration={prefersReducedMotion ? 0 : 0.65}
                  delay={prefersReducedMotion ? 0 : idx * 0.06}
                  trigger="scroll"
                  className={feature.spanClass}
                >
                  <SpotlightCard
                    theme="light"
                    spotlightColor="#0D9488"
                    intensity={0.14}
                    borderGlow={0.5}
                    className="group h-full !rounded-2xl !border-[#E2E8F0] !bg-[#F8FAFC] p-6 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:!border-[#0D9488]/50 hover:!bg-white hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.iconBox}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-0.5 text-[11px] font-semibold text-slate-600">
                        {feature.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>
                  </SpotlightCard>
                </AnimatedContent>
              )
            })}
          </div>
        </PageContainer>
      </section>

      {/* User Roles */}
      <section className="py-14 sm:py-16">
        <PageContainer>
          <AnimatedContent
            distance={prefersReducedMotion ? 0 : 28}
            duration={prefersReducedMotion ? 0 : 0.6}
            trigger="scroll"
          >
            <SectionHeading
              eyebrow="Role-Based Access"
              title="One platform tailored to three campus roles"
              subtitle="Each user signs into a dedicated workspace protected by role-based permissions."
            />
          </AnimatedContent>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {USER_ROLES.map((item, idx) => {
              const Icon = item.icon
              return (
                <AnimatedContent
                  key={item.role}
                  distance={prefersReducedMotion ? 0 : 36}
                  duration={prefersReducedMotion ? 0 : 0.65}
                  delay={prefersReducedMotion ? 0 : idx * 0.09}
                  trigger="scroll"
                >
                  <SpotlightCard
                    theme="light"
                    spotlightColor="#0D9488"
                    intensity={0.12}
                    borderGlow={0.45}
                    className={`flex h-full flex-col !rounded-2xl !border-[#E2E8F0] border-t-4 ${item.borderAccent} !bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconStyle}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A]">
                          {item.role}
                        </h3>
                        <p className="text-xs text-slate-500">{item.summary}</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.accessLabel}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2.5 border-t border-[#E2E8F0] pt-4 text-sm text-slate-600">
                      {item.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]"
                            aria-hidden="true"
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                </AnimatedContent>
              )
            })}
          </div>
        </PageContainer>
      </section>
    </PublicLayout>
  )
}
