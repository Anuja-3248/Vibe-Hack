export const WORKFLOW_STATUSES = ['Submitted', 'Assigned', 'In Progress', 'Resolved']
export const TRIAGE_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent', 'Critical']
export const AI_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Cleaning',
  'Infrastructure',
  'Furniture',
  'Wi-Fi / Technical',
  'Other',
]
export const AI_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
export const AI_DEPARTMENTS = [
  'Electrical Department',
  'Plumbing Department',
  'Housekeeping Department',
  'Infrastructure Department',
  'IT Department',
  'General Maintenance',
]
export const ISSUE_PHOTOS_BUCKET = 'issue-photos'
export const ALLOWED_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

export function formatIssueCode(id) {
  if (!id) return 'CMP-NEW'
  const raw = String(id).replace(/-/g, '')
  return `CMP-${raw.slice(0, 6).toUpperCase()}`
}

export function formatDateShort(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })} · ${date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

export function mapIssueUpdates(updates = [], fallbackTimestamp, fallbackActor = 'Student') {
  const sorted = [...updates].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  )

  if (sorted.length === 0 && fallbackTimestamp) {
    return [
      {
        id: 'initial',
        status: 'Submitted',
        timestamp: formatDateTime(fallbackTimestamp),
        rawTimestamp: fallbackTimestamp,
        actor: fallbackActor,
        note: 'Complaint submitted by student.',
      },
    ]
  }

  return sorted.map((u) => {
    const actorName = u.profiles?.full_name || u.profiles?.email || 'Campus Team'
    const roleLabel =
      u.profiles?.role === 'admin'
        ? 'Admin'
        : u.profiles?.role === 'maintenance'
          ? 'Maintenance'
          : 'Student'

    return {
      id: u.id,
      status: u.status || 'Submitted',
      timestamp: formatDateTime(u.created_at),
      rawTimestamp: u.created_at,
      actor: u.profiles ? `${actorName} (${roleLabel})` : actorName,
      note: u.message || `Status updated to ${u.status}.`,
    }
  })
}

/**
 * Normalizes a Supabase `issues` row for Student Dashboard & My Complaints views.
 */
export function normalizeStudentIssue(row) {
  const latestAssignment =
    Array.isArray(row.assignments) && row.assignments.length > 0
      ? row.assignments[row.assignments.length - 1]
      : null

  return {
    id: row.id,
    displayId: formatIssueCode(row.id),
    title: row.title,
    description: row.description,
    category: row.category,
    building: row.building,
    roomNumber: row.room || 'Not specified',
    priority: row.priority || 'Medium',
    status: row.status || 'Submitted',
    department: row.suggested_department || 'Pending Triage',
    assignedStaff: latestAssignment ? 'Assigned to Maintenance' : 'Awaiting assignment',
    aiCategory: row.ai_category || '',
    aiPriority: row.ai_priority || '',
    aiDepartment: row.ai_department || '',
    aiSummary: row.ai_summary || '',
    aiReason: row.ai_reason || '',
    photoUrl: row.photo_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    date: formatDateShort(row.created_at),
    updates: mapIssueUpdates(row.issue_updates, row.created_at, 'Student'),
  }
}

/**
 * Normalizes a Supabase `issues` row (with student profile, assignment, and updates) for Admin views.
 */
export function normalizeAdminIssue(row) {
  const studentProfile = row.profiles || null
  const studentName =
    studentProfile?.full_name || studentProfile?.email || 'Campus Student'
  const latestAssignment =
    Array.isArray(row.assignments) && row.assignments.length > 0
      ? row.assignments[row.assignments.length - 1]
      : null
  const staffProfile = latestAssignment?.profiles || null
  const hasAiAnalysis = Boolean(
    row.ai_category ||
      row.ai_priority ||
      row.ai_department ||
      row.ai_summary ||
      row.ai_reason,
  )

  return {
    id: row.id,
    displayId: formatIssueCode(row.id),
    title: row.title,
    description: row.description,
    category: row.category,
    building: row.building,
    roomNumber: row.room || 'Not specified',
    priority: row.priority || 'Medium',
    status: row.status || 'Submitted',
    department: row.suggested_department || 'Pending Review',
    photoUrl: row.photo_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    submittedDate: formatDateShort(row.created_at),
    assignedStaffId: latestAssignment?.staff_id || null,
    assignedStaffName: staffProfile?.full_name || null,
    assignedAt: latestAssignment?.assigned_at || null,
    assignedDate: latestAssignment?.assigned_at
      ? formatDateShort(latestAssignment.assigned_at)
      : null,
    assignmentNote: latestAssignment?.notes || '',
    student: {
      id: row.student_id ? String(row.student_id).slice(0, 8).toUpperCase() : '—',
      name: studentName,
      email: studentProfile?.email || '—',
      department: studentProfile?.department || 'Campus Student',
    },
    aiRecommendation: {
      hasAnalysis: hasAiAnalysis,
      summary: row.ai_summary || 'AI analysis has not been generated for this complaint yet.',
      suggestedCategory: row.ai_category || '',
      recommendedPriority: row.ai_priority || '',
      suggestedDepartment: row.ai_department || '',
      explanation:
        row.ai_reason ||
        (hasAiAnalysis
          ? 'Generated by Gemini AI triage intelligence. Review and confirm final values below.'
          : 'Run AI Analysis below or manually verify category, priority, and department before assigning.'),
    },
    history: mapIssueUpdates(row.issue_updates, row.created_at, studentName),
  }
}

/**
 * Normalizes a Supabase `assignments` join row for Maintenance Staff Dashboard views.
 */
export function normalizeStaffAssignment(row) {
  const issue = row.issues || {}
  const issueUpdates = Array.isArray(issue.issue_updates) ? issue.issue_updates : []

  return {
    id: issue.id || row.issue_id,
    displayId: formatIssueCode(issue.id || row.issue_id),
    assignmentId: row.id,
    title: issue.title || 'Assigned Maintenance Issue',
    description: issue.description || '',
    category: issue.category || 'General',
    building: issue.building || 'Campus',
    roomNumber: issue.room || 'Not specified',
    priority: issue.priority || 'Medium',
    status: issue.status || 'Assigned',
    department: issue.suggested_department || 'Campus Maintenance',
    submittedDate: formatDateShort(issue.created_at),
    assignedDate: formatDateShort(row.assigned_at),
    assignedAt: row.assigned_at,
    completionDate:
      issue.status === 'Resolved' ? formatDateShort(issue.updated_at) : null,
    adminNote: row.notes || '',
    assignedBy: 'Campus Administration',
    photoUrl: issue.photo_url || '',
    acknowledged:
      issue.status !== 'Assigned' ||
      issueUpdates.some((u) =>
        String(u.message || '').toLowerCase().includes('acknowledged'),
      ),
    updates: mapIssueUpdates(issueUpdates, row.assigned_at, 'Campus Administration'),
  }
}

export function formatDbError(error, fallback = 'Database operation failed. Please try again.') {
  const msg = error?.message || ''
  if (!msg) return fallback
  if (error?.code === '23505') {
    return 'This complaint is already assigned to a maintenance staff member.'
  }
  if (error?.code === '42501' || msg.toLowerCase().includes('row-level security')) {
    return 'You do not have permission to perform this action. Check your role and Supabase RLS policies.'
  }
  if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('failed to fetch')) {
    return 'Unable to connect to Supabase right now. Check your connection and try again.'
  }
  return msg
}

export function validateComplaintPhoto(file) {
  if (!file) {
    return { valid: true, error: '' }
  }

  const ext = String(file.name || '').split('.').pop()?.toLowerCase() || ''
  const mime = String(file.type || '').toLowerCase()

  if (!ALLOWED_PHOTO_MIME_TYPES.includes(mime) || !ALLOWED_PHOTO_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: 'Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP image.',
    }
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected image file is empty. Please choose another image.',
    }
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or smaller.',
    }
  }

  return { valid: true, error: '' }
}

export function formatStorageError(
  error,
  fallback = 'Photo upload failed. Please try again.',
) {
  const msg = String(error?.message || '')
  const lower = msg.toLowerCase()
  const status = String(error?.statusCode || error?.status || '')

  if (!msg) return fallback
  if (status === '403' || lower.includes('row-level security') || lower.includes('unauthorized')) {
    return 'Storage permission denied. Ensure your account is authorized and Storage policies are configured.'
  }
  if (status === '413' || lower.includes('payload too large') || lower.includes('maximum allowed size')) {
    return 'Image exceeds the 5 MB upload size limit.'
  }
  if (status === '415' || lower.includes('mime type')) {
    return 'Unsupported image format. Only JPG, JPEG, PNG, and WEBP images are allowed.'
  }
  if (lower.includes('not found')) {
    return 'Complaint photograph could not be found in private storage.'
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Network error while accessing photo storage. Please check your connection.'
  }
  return msg
}

export function createIssuePhotoPath({ studentId, issueId, file }) {
  const ext = String(file.name || '').split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ALLOWED_PHOTO_EXTENSIONS.includes(ext) ? ext : 'jpg'
  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${studentId}/${issueId}/${Date.now()}-${token}.${safeExt}`
}
