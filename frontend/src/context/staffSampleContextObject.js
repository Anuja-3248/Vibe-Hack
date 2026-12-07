import { createContext, useContext } from 'react'

export const StaffSampleContext = createContext(null)

/**
 * Accessor hook for Maintenance Staff Dashboard UI presentation state.
 */
export function useStaffSample() {
  const ctx = useContext(StaffSampleContext)
  if (!ctx) {
    throw new Error('useStaffSample must be used inside StaffSampleProvider')
  }
  return ctx
}
