import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatAuthError,
  getDashboardPathForRole,
  getInitials,
  ROLE_HOME_ROUTES,
  VALID_ROLES,
} from '../src/context/authContextObject.js'
import { cn } from '../src/lib/utils.js'

test('role routing allows only valid CAMPORA roles and redirects unknown values safely', () => {
  assert.deepEqual(VALID_ROLES, ['student', 'admin', 'maintenance'])
  assert.equal(getDashboardPathForRole('student'), ROLE_HOME_ROUTES.student)
  assert.equal(getDashboardPathForRole('admin'), ROLE_HOME_ROUTES.admin)
  assert.equal(getDashboardPathForRole('maintenance'), ROLE_HOME_ROUTES.maintenance)

  assert.equal(getDashboardPathForRole('superadmin'), '/login')
  assert.equal(getDashboardPathForRole(null), '/login')
  assert.equal(getDashboardPathForRole(undefined), '/login')
})

test('getInitials generates deterministic initials from names and emails', () => {
  assert.equal(getInitials('Anuja Pawar', 'anuja@campus.edu'), 'AP')
  assert.equal(getInitials('Admin', ''), 'AD')
  assert.equal(getInitials('', 'staff@campus.edu'), 'ST')
  assert.equal(getInitials('', ''), 'CU')
})

test('formatAuthError provides friendly messages without leaking raw internals', () => {
  assert.match(
    formatAuthError({ message: 'Invalid login credentials' }),
    /Incorrect email or password/i,
  )
  assert.match(
    formatAuthError({ message: 'Email not confirmed' }),
    /confirm your email/i,
  )
  assert.match(
    formatAuthError({ message: 'User already registered' }),
    /already exists/i,
  )
  assert.match(
    formatAuthError({ message: 'Password should be at least 6 characters' }),
    /at least 6 characters/i,
  )
  assert.match(
    formatAuthError({ message: 'Too many requests' }),
    /Too many attempts/i,
  )
  assert.equal(formatAuthError(null, 'Sign in failed'), 'Sign in failed')
})

test('cn utility merges Tailwind classes cleanly without conflict duplication', () => {
  assert.equal(cn('px-4 py-2 text-sm', 'px-6 text-base'), 'py-2 px-6 text-base')
})
