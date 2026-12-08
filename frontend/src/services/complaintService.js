import { getInitials } from '../context/authContextObject'
import { supabase } from '../supabaseClient'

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

function mapIssueUpdates(updates = [], fallbackTimestamp, fallbackActor = 'Student') {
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

function createIssuePhotoPath({ studentId, issueId, file }) {
  const ext = String(file.name || '').split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = ALLOWED_PHOTO_EXTENSIONS.includes(ext) ? ext : 'jpg'
  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${studentId}/${issueId}/${Date.now()}-${token}.${safeExt}`
}

export async function uploadComplaintPhoto({ studentId, issueId, file }) {
  const check = validateComplaintPhoto(file)
  if (!check.valid) {
    throw new Error(check.error)
  }

  const storagePath = createIssuePhotoPath({ studentId, issueId, file })
  const { data, error } = await supabase.storage
    .from(ISSUE_PHOTOS_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

  if (error) {
    throw new Error(formatStorageError(error, 'Failed to upload complaint photograph.'))
  }

  return data?.path || storagePath
}

export async function removeUploadedComplaintPhoto(storagePath) {
  if (!storagePath) return
  try {
    await supabase.storage.from(ISSUE_PHOTOS_BUCKET).remove([storagePath])
  } catch {
    // Cleanup is best-effort during failed complaint rollback; preserve primary error
  }
}

/**
 * Generates a short-lived signed URL (default 5 min) for authorized private bucket viewing.
 */
export async function createSignedComplaintPhotoUrl(
  storagePath,
  expiresInSeconds = 300,
) {
  if (!storagePath) return null

  const { data, error } = await supabase.storage
    .from(ISSUE_PHOTOS_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds)

  if (error || !data?.signedUrl) {
    throw new Error(
      formatStorageError(error, 'Unable to load complaint photograph.'),
    )
  }

  return data.signedUrl
}

/**
 * Fetches complaints owned by the currently authenticated student.
 */
export async function fetchStudentIssues(studentId) {
  if (!studentId) return []

  const buildQuery = (includePhase9Columns) => {
    const aiCols = includePhase9Columns
      ? 'ai_category, ai_priority, ai_department, ai_summary, ai_reason,'
      : 'ai_summary,'

    return supabase
      .from('issues')
      .select(
        `
        id,
        student_id,
        title,
        description,
        category,
        building,
        room,
        priority,
        status,
        suggested_department,
        ${aiCols}
        photo_url,
        created_at,
        updated_at,
        issue_updates (
          id,
          updated_by,
          status,
          message,
          created_at
        )
      `,
      )
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
  }

  let { data, error } = await buildQuery(true)
  if (error?.code === '42703') {
    ;({ data, error } = await buildQuery(false))
  }

  if (error) throw error
  return (data || []).map(normalizeStudentIssue)
}

/**
 * Inserts a new student complaint using the verified auth user ID.
 * If an optional photoFile is attached, uploads it to private Storage first and
 * rolls back ONLY that uploaded file if saving the complaint row fails.
 */
export async function createStudentIssue({
  studentId,
  title,
  description,
  category,
  building,
  room,
  photoFile = null,
  onStageChange,
}) {
  if (!studentId) {
    throw new Error('You must be signed in as a student to submit a complaint.')
  }

  const issueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`

  let uploadedPath = null

  if (photoFile) {
    onStageChange?.('uploading')
    uploadedPath = await uploadComplaintPhoto({
      studentId,
      issueId,
      file: photoFile,
    })
  }

  onStageChange?.('saving')

  const payload = {
    id: issueId,
    student_id: studentId,
    title: title.trim(),
    description: description.trim(),
    category,
    building,
    room: room?.trim() ? room.trim() : null,
    priority: 'Medium',
    status: 'Submitted',
    photo_url: uploadedPath,
  }

  try {
    const { data, error } = await supabase
      .from('issues')
      .insert(payload)
      .select(
        'id, student_id, title, description, category, building, room, priority, status, photo_url, created_at',
      )
      .single()

    if (error) throw error
    return normalizeStudentIssue(data)
  } catch (insertError) {
    if (uploadedPath) {
      await removeUploadedComplaintPhoto(uploadedPath)
    }
    throw insertError
  }
}

/**
 * Fetches all campus complaints for Admin review, analytics, and status management.
 */
export async function fetchAllAdminIssues() {
  const buildQuery = (includePhase9Columns) => {
    const aiCols = includePhase9Columns
      ? 'ai_category, ai_priority, ai_department, ai_summary, ai_reason,'
      : 'ai_summary,'

    return supabase
      .from('issues')
      .select(
        `
        id,
        student_id,
        title,
        description,
        category,
        building,
        room,
        priority,
        status,
        suggested_department,
        ${aiCols}
        photo_url,
        created_at,
        updated_at,
        profiles!issues_student_id_fkey (
          id,
          full_name,
          email,
          department
        ),
        assignments (
          id,
          staff_id,
          notes,
          assigned_at,
          profiles (
            id,
            full_name,
            department
          )
        ),
        issue_updates (
          id,
          updated_by,
          status,
          message,
          created_at,
          profiles (
            id,
            full_name,
            role
          )
        )
      `,
      )
      .order('created_at', { ascending: false })
  }

  let { data, error } = await buildQuery(true)
  if (error?.code === '42703') {
    ;({ data, error } = await buildQuery(false))
  }

  if (error) throw error
  return (data || []).map(normalizeAdminIssue)
}

/**
 * Calls the secure Supabase Edge Function `analyze-complaint` (server-side Gemini AI).
 * Never throws on AI downtime so complaint submission and admin triage stay resilient.
 */
export async function requestComplaintAiAnalysis({ issueId, title, description }) {
  try {
    const { data, error } = await supabase.functions.invoke('analyze-complaint', {
      body: {
        issueId: issueId || undefined,
        title: title?.trim() || '',
        description: description?.trim() || '',
      },
    })

    if (error) {
      let friendlyMessage = 'AI analysis is temporarily unavailable. Your complaint is saved safely.'
      let code = 'AI_UNAVAILABLE'

      try {
        if (error.context && typeof error.context.json === 'function') {
          const payload = await error.context.json()
          if (payload?.error) friendlyMessage = payload.error
          if (payload?.code) code = payload.code
        }
      } catch {
        // Ignore parse failures on error context
      }

      return { ok: false, message: friendlyMessage, code }
    }

    if (!data?.analysis) {
      return {
        ok: false,
        message: 'AI analysis returned an incomplete response. Please review manually.',
        code: 'AI_INCOMPLETE',
      }
    }

    return {
      ok: true,
      analysis: {
        category: data.analysis.category || 'Other',
        priority: data.analysis.priority || 'Medium',
        department: data.analysis.department || 'General Maintenance',
        summary: data.analysis.summary || '',
        priorityReason: data.analysis.priority_reason || '',
      },
      persisted: Boolean(data.persisted),
      model: data.model || 'gemini-2.5-flash',
    }
  } catch {
    return {
      ok: false,
      message: 'Unable to reach AI triage service right now. Your complaint is saved safely.',
      code: 'AI_NETWORK_ERROR',
    }
  }
}

/**
 * Fetches maintenance staff profiles (`role = 'maintenance'`) without exposing personal emails.
 */
export async function fetchMaintenanceStaffProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, department')
    .eq('role', 'maintenance')
    .order('full_name', { ascending: true })

  if (error) throw error

  return (data || []).map((staff) => {
    const name = staff.full_name || 'Maintenance Staff'
    return {
      id: staff.id,
      name,
      initials: getInitials(name, ''),
      department: staff.department || 'Campus Maintenance',
      maxCapacity: 5,
    }
  })
}

/**
 * Assigns a complaint to a verified maintenance staff member (prevents duplicate assignments).
 */
export async function assignIssueToStaff({
  issueId,
  staffId,
  staffName,
  adminUserId,
  category,
  priority,
  suggestedDepartment,
  note,
}) {
  if (!issueId || !staffId || !adminUserId) {
    throw new Error('Missing complaint, staff member, or administrator identifier.')
  }

  // Guard against duplicate active assignment records for the same complaint
  const { data: existingAssignment, error: checkErr } = await supabase
    .from('assignments')
    .select('id')
    .eq('issue_id', issueId)
    .maybeSingle()

  if (checkErr) throw checkErr
  if (existingAssignment) {
    throw new Error('This complaint already has an active assignment.')
  }

  const trimmedNote = note?.trim() || ''

  const { error: assignErr } = await supabase.from('assignments').insert({
    issue_id: issueId,
    staff_id: staffId,
    notes: trimmedNote || null,
  })

  if (assignErr) throw assignErr

  const issuePatch = {
    status: 'Assigned',
    priority,
    suggested_department: suggestedDepartment?.trim() || null,
  }
  if (category?.trim()) {
    issuePatch.category = category.trim()
  }

  const { error: updateErr } = await supabase
    .from('issues')
    .update(issuePatch)
    .eq('id', issueId)

  if (updateErr) throw updateErr

  const message = `Assigned to ${staffName || 'Maintenance Staff'} (${priority} priority${
    suggestedDepartment ? `, ${suggestedDepartment}` : ''
  }).${trimmedNote ? ` Note: ${trimmedNote}` : ''}`

  const { error: logErr } = await supabase.from('issue_updates').insert({
    issue_id: issueId,
    updated_by: adminUserId,
    status: 'Assigned',
    message,
  })

  if (logErr) throw logErr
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

/**
 * Fetches complaints assigned exclusively to the authenticated Maintenance Staff user.
 */
export async function fetchStaffAssignedIssues(staffId) {
  if (!staffId) return []

  const { data, error } = await supabase
    .from('assignments')
    .select(
      `
      id,
      issue_id,
      staff_id,
      notes,
      assigned_at,
      issues (
        id,
        title,
        description,
        category,
        building,
        room,
        priority,
        status,
        suggested_department,
        photo_url,
        created_at,
        updated_at,
        issue_updates (
          id,
          updated_by,
          status,
          message,
          created_at
        )
      )
    `,
    )
    .eq('staff_id', staffId)
    .order('assigned_at', { ascending: false })

  if (error) throw error
  return (data || [])
    .filter((row) => Boolean(row.issues))
    .map(normalizeStaffAssignment)
}

/**
 * Updates an issue's status, priority, and suggested department as Admin,
 * and logs an entry in public.issue_updates.
 */
export async function updateIssueAsAdmin({
  issueId,
  adminUserId,
  status,
  category,
  priority,
  suggestedDepartment,
  note,
}) {
  if (!issueId || !adminUserId) {
    throw new Error('Missing issue or administrator identifier.')
  }

  const issuePatch = {
    status,
    priority,
    suggested_department: suggestedDepartment?.trim() || null,
  }
  if (category?.trim()) {
    issuePatch.category = category.trim()
  }

  const { error: updateErr } = await supabase
    .from('issues')
    .update(issuePatch)
    .eq('id', issueId)

  if (updateErr) throw updateErr

  const remark = note?.trim()
    ? note.trim()
    : `Admin set status to ${status} with ${priority} priority${
        suggestedDepartment ? ` (${suggestedDepartment})` : ''
      }.`

  const { error: logErr } = await supabase.from('issue_updates').insert({
    issue_id: issueId,
    updated_by: adminUserId,
    status,
    message: remark,
  })

  if (logErr) throw logErr
}

/**
 * Records task acknowledgment in `public.issue_updates` for an assigned maintenance staff user.
 */
export async function acknowledgeAssignedIssue({
  issueId,
  staffUserId,
  currentStatus = 'Assigned',
}) {
  if (!issueId || !staffUserId) {
    throw new Error('Missing complaint or staff identifier.')
  }

  const { error } = await supabase.from('issue_updates').insert({
    issue_id: issueId,
    updated_by: staffUserId,
    status: currentStatus,
    message: 'Task acknowledged by maintenance staff.',
  })

  if (error) throw error
}

/**
 * Adds a validated work progress note to `public.issue_updates`.
 */
export async function addStaffWorkNote({
  issueId,
  staffUserId,
  currentStatus = 'In Progress',
  note,
}) {
  const trimmed = note?.trim()
  if (!issueId || !staffUserId) {
    throw new Error('Missing complaint or staff identifier.')
  }
  if (!trimmed) {
    throw new Error('Please enter a work progress note before saving.')
  }

  const { error } = await supabase.from('issue_updates').insert({
    issue_id: issueId,
    updated_by: staffUserId,
    status: currentStatus === 'Submitted' ? 'Assigned' : currentStatus,
    message: trimmed,
  })

  if (error) throw error
}

/**
 * Transitions an assigned complaint (`Assigned -> In Progress` or `-> Resolved`)
 * and logs the status change + note in `public.issue_updates`.
 */
export async function updateIssueStatusAsStaff({
  issueId,
  staffUserId,
  nextStatus,
  note,
}) {
  if (!issueId || !staffUserId) {
    throw new Error('Missing complaint or staff identifier.')
  }
  if (nextStatus !== 'In Progress' && nextStatus !== 'Resolved') {
    throw new Error('Maintenance staff can only update tasks to In Progress or Resolved.')
  }

  const trimmed = note?.trim() || ''
  if (nextStatus === 'Resolved' && !trimmed) {
    throw new Error(
      'Please enter a final resolution note describing the completed repair.',
    )
  }

  const { data: updatedIssue, error: updateErr } = await supabase
    .from('issues')
    .update({ status: nextStatus })
    .eq('id', issueId)
    .select('id, status')
    .maybeSingle()

  if (updateErr) throw updateErr
  if (!updatedIssue) {
    throw new Error(
      'Complaint could not be updated. Ensure it is still assigned to your profile.',
    )
  }

  const message =
    trimmed ||
    (nextStatus === 'In Progress'
      ? 'Maintenance staff started work on this complaint.'
      : 'Repair completed and complaint marked as Resolved.')

  const { error: logErr } = await supabase.from('issue_updates').insert({
    issue_id: issueId,
    updated_by: staffUserId,
    status: nextStatus,
    message,
  })

  if (logErr) throw logErr
}
