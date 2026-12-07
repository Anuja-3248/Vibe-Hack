import { BarChart3 } from 'lucide-react'
import { useState } from 'react'

/**
 * Dependency-free SVG donut chart showing complaint status distribution.
 */
export function ComplaintDonutChart({ segments, periodLabel = 'This Month' }) {
  const [hoveredLabel, setHoveredLabel] = useState(null)

  const total = segments.reduce((sum, item) => sum + item.count, 0)
  const radius = 54
  const circumference = 2 * Math.PI * radius

  const { arcs } = segments.reduce(
    (acc, item) => {
      const fraction = total > 0 ? item.count / total : 0
      const dashLength = fraction * circumference
      const dashOffset = -acc.cumulative * circumference

      return {
        cumulative: acc.cumulative + fraction,
        arcs: [
          ...acc.arcs,
          {
            ...item,
            percentage: total > 0 ? Math.round(fraction * 100) : 0,
            dashArray: `${dashLength} ${circumference - dashLength}`,
            dashOffset,
          },
        ],
      }
    },
    { cumulative: 0, arcs: [] },
  )

  const activeSegment = arcs.find((item) => item.label === hoveredLabel)

  return (
    <div
      id="complaint-overview"
      className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
            <BarChart3 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-[#0F172A]">Complaint Overview</h2>
        </div>
        <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-slate-600">
          {periodLabel}
        </span>
      </div>

      <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-6 sm:flex-row sm:justify-around">
        <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Complaint status distribution across ${total} total complaints`}
          >
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="22"
            />
            {arcs.map((arc) => {
              const isHighlighted = !hoveredLabel || hoveredLabel === arc.label
              return (
                <circle
                  key={arc.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={hoveredLabel === arc.label ? '25' : '22'}
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="butt"
                  className="cursor-pointer transition-all duration-150"
                  style={{ opacity: isHighlighted ? 1 : 0.35 }}
                  onMouseEnter={() => setHoveredLabel(arc.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                />
              )
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-extrabold text-[#0F172A]">
              {activeSegment ? activeSegment.count : total}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {activeSegment ? activeSegment.label : 'Total'}
            </span>
          </div>
        </div>

        <ul className="w-full max-w-[200px] space-y-3">
          {arcs.map((item) => (
            <li
              key={item.label}
              onMouseEnter={() => setHoveredLabel(item.label)}
              onMouseLeave={() => setHoveredLabel(null)}
              className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-[#F8FAFC]"
            >
              <span className="flex items-center gap-2.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="font-medium">{item.label}</span>
              </span>
              <span className="font-bold text-[#0F172A]">
                {item.percentage}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
