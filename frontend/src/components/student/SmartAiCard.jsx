import { ArrowRight, Building2, Gauge, Sparkles, Tag, X } from 'lucide-react'
import { useState } from 'react'
import SpotlightCard from '../reactbits/SpotlightCard'
import { ShineBorder } from '../ui/ShineBorder'

const AI_STEPS = [
  {
    label: 'Smart Classification',
    detail: 'Categorizes electrical, plumbing, equipment, furniture, or IT issues.',
    icon: Tag,
  },
  {
    label: 'Priority Detection',
    detail: 'Flags urgent classroom or safety hazards as High, Medium, or Low.',
    icon: Gauge,
  },
  {
    label: 'Department Routing',
    detail: 'Recommends the matching campus maintenance team for admin review.',
    icon: Building2,
  },
]

/**
 * Student AI Analysis card wrapped in official React Bits SpotlightCard.
 */
export function SmartAiCard() {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <>
      <SpotlightCard
        theme="light"
        spotlightColor="#0D9488"
        intensity={0.12}
        spotlightSize={260}
        borderGlow={0.45}
        className="h-full rounded-2xl border border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] via-[#ECFEFF] to-[#D8F3FF] p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]"
      >
        <ShineBorder
          borderWidth={1.5}
          duration={16}
          shineColor={['#0D9488', '#38BDF8', '#14B8A6']}
        />
        <div className="relative z-10 flex h-full flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xs space-y-3 self-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-bold text-[#0F172A] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              AI Analysis
            </div>

            <h2 className="text-xl leading-snug font-extrabold tracking-tight text-[#0F172A]">
              Your recent complaints are being resolved{' '}
              <span className="text-[#0D9488]">40% faster!</span>
            </h2>

            <p className="text-xs leading-relaxed text-slate-600">
              CAMPORA AI summarizes descriptions, suggests priority, and routes
              issues to the right campus department.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-xs transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
              >
                View Details
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-end gap-2 self-end rounded-2xl border border-white/80 bg-white/70 px-4 pt-5 pb-3 shadow-xs">
            <div className="h-10 w-5 rounded-t-md bg-sky-200" />
            <div className="h-16 w-5 rounded-t-md bg-sky-300" />
            <div className="h-22 w-5 rounded-t-md bg-[#14B8A6]" />
            <div className="h-28 w-5 rounded-t-md bg-[#0D9488]" />
          </div>
        </div>
      </SpotlightCard>

      {showDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="smart-ai-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="smart-ai-modal-title"
                    className="text-base font-bold text-[#0F172A]"
                  >
                    How CAMPORA AI Analysis Works
                  </h3>
                  <p className="text-xs text-slate-500">
                    Server-side Gemini AI triage via Supabase Edge Functions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDetails(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {AI_STEPS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0D9488] shadow-xs">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
