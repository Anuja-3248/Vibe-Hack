import { Calendar, Eye, MapPin, Tag } from 'lucide-react'
import campusBuildingImg from '../../assets/campus-building.jpg'
import campusLectureHallImg from '../../assets/campus-lecture-hall.jpg'
import campusModernImg from '../../assets/campus-modern-1.jpg'
import { StatusBadge } from './StatusBadge'
import { DirectionAwareHover } from '../ui/DirectionAwareHover'

function pickCampusVisual(category = '') {
  const normalized = category.toLowerCase()
  if (
    normalized.includes('electrical') ||
    normalized.includes('wi-fi') ||
    normalized.includes('equipment')
  ) {
    return campusLectureHallImg
  }
  if (normalized.includes('plumbing') || normalized.includes('clean')) {
    return campusModernImg
  }
  return campusBuildingImg
}

/**
 * Reusable interactive complaint card built with 21st.dev DirectionAwareHover.
 */
export function ComplaintVisualCard({
  complaint,
  onSelect,
  studentName = null,
}) {
  const imageUrl = pickCampusVisual(complaint.category)
  const roomLabel =
    complaint.roomNumber && complaint.roomNumber !== 'Not specified'
      ? `${complaint.building} · ${complaint.roomNumber}`
      : complaint.building

  return (
    <DirectionAwareHover
      imageUrl={imageUrl}
      imageAlt={`${complaint.building} maintenance issue card`}
      ariaLabel={`Open complaint ${complaint.displayId}: ${complaint.title}`}
      onClick={() => onSelect(complaint.id)}
      staticHeader={
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-[#0F172A]/85 px-2.5 py-1 text-[11px] font-bold text-[#2DD4BF] backdrop-blur-xs">
            {complaint.displayId}
          </span>
          <StatusBadge label={complaint.status} />
        </div>
      }
      staticFooter={
        <div className="space-y-1 text-white">
          <p className="line-clamp-1 text-sm font-bold">{complaint.title}</p>
          <p className="flex items-center gap-1 text-xs text-slate-200">
            <MapPin className="h-3 w-3 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
            <span className="truncate">{roomLabel}</span>
          </p>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={complaint.priority} />
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
            <Tag className="h-3 w-3 text-[#2DD4BF]" aria-hidden="true" />
            {complaint.category}
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm leading-snug font-bold text-white">
          {complaint.title}
        </h3>

        <p className="line-clamp-1 text-xs text-slate-200">{roomLabel}</p>

        <div className="flex items-center justify-between border-t border-white/15 pt-2 text-[11px] text-slate-200">
          <span className="inline-flex items-center gap-1 truncate">
            <Calendar className="h-3 w-3 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
            {studentName
              ? `${studentName} · ${complaint.submittedDate}`
              : complaint.date || complaint.submittedDate}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2DD4BF]">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Inspect
          </span>
        </div>
      </div>
    </DirectionAwareHover>
  )
}
