import { createContext, useContext } from 'react'

export const AdminSampleContext = createContext(null)

/**
 * Accessor hook for Phase 3 Admin Dashboard sample presentation state.
 */
export function useAdminSample() {
  const ctx = useContext(AdminSampleContext)
  if (!ctx) {
    throw new Error('useAdminSample must be used inside AdminSampleProvider')
  }
  return ctx
}
