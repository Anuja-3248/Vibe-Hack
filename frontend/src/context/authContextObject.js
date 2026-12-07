import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return context
}

export const VALID_ROLES = ['student', 'admin', 'maintenance']

export const ROLE_HOME_ROUTES = {
  student: '/student/dashboard',
  admin: '/admin/dashboard',
  maintenance: '/staff/dashboard',
}

export function getDashboardPathForRole(role) {
  return ROLE_HOME_ROUTES[role] || '/login'
}

export function getInitials(name, email) {
  const source = (name || '').trim()
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return source.slice(0, 2).toUpperCase()
  }
  if (email) {
    return email.slice(0, 2).toUpperCase()
  }
  return 'CU'
}

export function formatAuthError(error, fallback = 'Authentication failed. Please try again.') {
  const raw = error?.message || ''
  const lower = raw.toLowerCase()

  if (!raw) return fallback
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the verification link sent to your inbox before signing in.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Unable to reach authentication service. Check your internet connection and try again.'
  }
  return raw
}
