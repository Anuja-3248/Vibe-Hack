import assert from 'node:assert/strict'
import test from 'node:test'
import {
  AI_CATEGORIES,
  AI_DEPARTMENTS,
  AI_PRIORITIES,
  createIssuePhotoPath,
  formatDateShort,
  formatDateTime,
  formatDbError,
  formatIssueCode,
  formatStorageError,
  MAX_PHOTO_BYTES,
  normalizeAdminIssue,
  normalizeStaffAssignment,
  normalizeStudentIssue,
  TRIAGE_PRIORITIES,
  validateComplaintPhoto,
  WORKFLOW_STATUSES,
} from '../src/services/complaintDomain.js'

test('workflow and AI allowlist constants match CAMPORA constraints', () => {
  assert.deepEqual(WORKFLOW_STATUSES, [
    'Submitted',
    'Assigned',
    'In Progress',
    'Resolved',
  ])
  assert.ok(TRIAGE_PRIORITIES.includes('Urgent'))
  assert.ok(AI_CATEGORIES.includes('Wi-Fi / Technical'))
  assert.deepEqual(AI_PRIORITIES, ['Low', 'Medium', 'High', 'Urgent'])
  assert.ok(AI_DEPARTMENTS.includes('General Maintenance'))
})

test('validateComplaintPhoto accepts optional and valid image files', () => {
  assert.deepEqual(validateComplaintPhoto(null), { valid: true, error: '' })
  assert.deepEqual(validateComplaintPhoto(undefined), { valid: true, error: '' })

  const validPng = { name: 'switchboard.PNG', type: 'image/png', size: 1024 }
  assert.deepEqual(validateComplaintPhoto(validPng), { valid: true, error: '' })

  const maxBoundaryWebp = {
    name: 'leak.webp',
    type: 'image/webp',
    size: MAX_PHOTO_BYTES,
  }
  assert.deepEqual(validateComplaintPhoto(maxBoundaryWebp), { valid: true, error: '' })
})

test('validateComplaintPhoto rejects invalid types, spoofed MIME, 0-byte, and oversized files', () => {
  const zeroByte = { name: 'empty.jpg', type: 'image/jpeg', size: 0 }
  assert.equal(validateComplaintPhoto(zeroByte).valid, false)

  const oversized = {
    name: 'huge.jpg',
    type: 'image/jpeg',
    size: MAX_PHOTO_BYTES + 1,
  }
  assert.equal(validateComplaintPhoto(oversized).valid, false)
  assert.match(validateComplaintPhoto(oversized).error, /5 MB/i)

  const pdfFile = { name: 'report.pdf', type: 'application/pdf', size: 5000 }
  assert.equal(validateComplaintPhoto(pdfFile).valid, false)

  const spoofedExt = { name: 'image.png', type: 'application/pdf', size: 5000 }
  assert.equal(validateComplaintPhoto(spoofedExt).valid, false)
})

test('createIssuePhotoPath scopes upload paths by studentId and issueId cleanly', () => {
  const path = createIssuePhotoPath({
    studentId: 'stu-123',
    issueId: 'iss-456',
    file: { name: 'Campus.WEBP', type: 'image/webp' },
  })
  assert.ok(path.startsWith('stu-123/iss-456/'))
  assert.ok(path.endsWith('.webp'))

  const fallbackExt = createIssuePhotoPath({
    studentId: 'stu-123',
    issueId: 'iss-456',
    file: { name: 'noextension', type: 'image/jpeg' },
  })
  assert.ok(fallbackExt.endsWith('.jpg'))
})

test('formatIssueCode and date helpers gracefully handle missing or invalid inputs', () => {
  assert.equal(formatIssueCode(null), 'CMP-NEW')
  assert.equal(
    formatIssueCode('12ab34cd-56ef-7890-abcd-1234567890ab'),
    'CMP-12AB34',
  )
  assert.equal(formatDateShort(''), '—')
  assert.equal(formatDateShort('not-a-date'), '—')
  assert.equal(formatDateTime(null), '—')
})

test('formatDbError and formatStorageError translate low-level failures safely', () => {
  assert.match(formatDbError({ code: '23505', message: 'dup' }), /already assigned/i)
  assert.match(formatDbError({ code: '42501', message: 'rls' }), /permission/i)
  assert.match(
    formatDbError({ message: 'TypeError: Failed to fetch' }),
    /connect to Supabase/i,
  )
  assert.equal(formatDbError(null, 'Custom fallback'), 'Custom fallback')

  assert.match(formatStorageError({ statusCode: '403', message: 'unauthorized' }), /permission denied/i)
  assert.match(formatStorageError({ statusCode: '413', message: 'payload too large' }), /5 MB/i)
  assert.match(formatStorageError({ statusCode: '415', message: 'mime type' }), /Unsupported image/i)
  assert.match(formatStorageError({ message: 'Object not found' }), /could not be found/i)
})

test('normalizeStudentIssue handles missing AI fields and builds chronological timeline', () => {
  const row = {
    id: 'abcdef12-0000-0000-0000-000000000000',
    title: 'Ceiling light flickering',
    description: 'Light flickers continuously in Room 201',
    category: 'Electrical',
    building: 'Academic Block A',
    room: null,
    priority: null,
    status: null,
    suggested_department: null,
    created_at: '2026-12-08T08:00:00Z',
    updated_at: '2026-12-08T08:05:00Z',
    issue_updates: [
      {
        id: 'u2',
        status: 'Assigned',
        message: 'Assigned to electrician.',
        created_at: '2026-12-08T08:05:00Z',
        profiles: { full_name: 'Admin User', role: 'admin' },
      },
      {
        id: 'u1',
        status: 'Submitted',
        message: 'Submitted.',
        created_at: '2026-12-08T08:00:00Z',
        profiles: { full_name: 'Student One', role: 'student' },
      },
    ],
  }

  const normalized = normalizeStudentIssue(row)
  assert.equal(normalized.displayId, 'CMP-ABCDEF')
  assert.equal(normalized.roomNumber, 'Not specified')
  assert.equal(normalized.priority, 'Medium')
  assert.equal(normalized.status, 'Submitted')
  assert.equal(normalized.department, 'Pending Triage')
  assert.equal(normalized.aiCategory, '')
  assert.equal(normalized.updates[0].id, 'u1')
  assert.equal(normalized.updates[1].actor, 'Admin User (Admin)')
})

test('normalizeAdminIssue separates Gemini AI recommendations from confirmed fields', () => {
  const row = {
    id: '11223344-0000-0000-0000-000000000000',
    student_id: 'abcd1234-5678-90ef-1111-222233334444',
    title: 'Exposed wire near projector',
    description: 'Live wires sparking near ceiling mount.',
    category: 'Other',
    building: 'Science Hall',
    room: 'Lab 2',
    priority: 'Medium',
    status: 'Submitted',
    suggested_department: null,
    ai_category: 'Electrical',
    ai_priority: 'Urgent',
    ai_department: 'Electrical Department',
    ai_summary: 'Exposed live wiring near ceiling projector poses electrical hazard.',
    ai_reason: 'Immediate spark/electrical safety risk in active laboratory.',
    created_at: '2026-12-08T09:00:00Z',
    updated_at: '2026-12-08T09:00:00Z',
    profiles: { full_name: 'Aarav Patel', email: 'aarav@campus.edu' },
  }

  const adminView = normalizeAdminIssue(row)
  assert.equal(adminView.priority, 'Medium')
  assert.equal(adminView.category, 'Other')
  assert.equal(adminView.aiRecommendation.hasAnalysis, true)
  assert.equal(adminView.aiRecommendation.recommendedPriority, 'Urgent')
  assert.equal(adminView.aiRecommendation.suggestedCategory, 'Electrical')
  assert.equal(adminView.aiRecommendation.suggestedDepartment, 'Electrical Department')
  assert.equal(adminView.student.id, 'ABCD1234')
})

test('normalizeStaffAssignment handles unexpected empty issue payload and detects acknowledgment', () => {
  const minimal = normalizeStaffAssignment({
    id: 'asgn-1',
    issue_id: '99887766-0000-0000-0000-000000000000',
    assigned_at: '2026-12-08T09:10:00Z',
    issues: {
      id: '99887766-0000-0000-0000-000000000000',
      status: 'Assigned',
      issue_updates: [
        {
          id: 'u1',
          status: 'Assigned',
          message: 'Task acknowledged by maintenance staff.',
          created_at: '2026-12-08T09:15:00Z',
        },
      ],
    },
  })

  assert.equal(minimal.displayId, 'CMP-998877')
  assert.equal(minimal.acknowledged, true)
  assert.equal(minimal.completionDate, null)
})
