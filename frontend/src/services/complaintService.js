import { getInitials } from '../context/authContextObject'
import { supabase } from '../supabaseClient'
import {
  createIssuePhotoPath,
  formatStorageError,
  ISSUE_PHOTOS_BUCKET,
  normalizeAdminIssue,
  normalizeStaffAssignment,
  normalizeStudentIssue,
  validateComplaintPhoto,
} from './complaintDomain'

export * from './complaintDomain'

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
