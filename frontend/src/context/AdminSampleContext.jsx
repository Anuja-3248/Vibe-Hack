import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  assignIssueToStaff,
  fetchAllAdminIssues,
  fetchMaintenanceStaffProfiles,
  formatDbError,
  requestComplaintAiAnalysis,
  updateIssueAsAdmin,
} from '../services/complaintService'
import { supabase } from '../supabaseClient'
import { AdminSampleContext } from './adminSampleContextObject'
import { useAuth } from './authContextObject'

/**
 * Provides live Supabase complaint & staff profile state for Admin Dashboard views.
 */
export function AdminSampleProvider({ children }) {
  const { user, role } = useAuth()
  const adminId = role === 'admin' ? user?.id ?? null : null

  const [state, setState] = useState({
    resolvedAdminId: null,
    complaints: [],
    staffList: [],
    error: '',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComplaintId, setSelectedComplaintId] = useState(null)

  const loadAdminData = useCallback(async (targetAdminId) => {
    const [complaints, staffList] = await Promise.all([
      fetchAllAdminIssues(),
      fetchMaintenanceStaffProfiles(),
    ])
    return {
      resolvedAdminId: targetAdminId,
      complaints,
      staffList,
      error: '',
    }
  }, [])

  useEffect(() => {
    if (!adminId) return undefined
    let cancelled = false

    loadAdminData(adminId)
      .then((nextState) => {
        if (!cancelled) {
          setState(nextState)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            resolvedAdminId: adminId,
            complaints: [],
            staffList: [],
            error: formatDbError(err, 'Failed to load campus complaints.'),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [adminId, loadAdminData])

  // Auto-sync on window focus and Realtime changes across issues, assignments, and updates
  useEffect(() => {
    if (!adminId || typeof window === 'undefined') return undefined

    const syncNow = () => {
      loadAdminData(adminId)
        .then((nextState) => setState(nextState))
        .catch(() => {})
    }

    window.addEventListener('focus', syncNow)

    const channel = supabase
      .channel(`admin-sync-${adminId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'issues' }, syncNow)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'assignments' },
        syncNow,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'issue_updates' },
        syncNow,
      )
      .subscribe()

    return () => {
      window.removeEventListener('focus', syncNow)
      supabase.removeChannel(channel)
    }
  }, [adminId, loadAdminData])

  const refreshComplaints = useCallback(async () => {
    if (!adminId) return
    setState((prev) => ({ ...prev, resolvedAdminId: null, error: '' }))
    try {
      const nextState = await loadAdminData(adminId)
      setState(nextState)
    } catch (err) {
      setState({
        resolvedAdminId: adminId,
        complaints: [],
        staffList: [],
        error: formatDbError(err, 'Failed to load campus complaints.'),
      })
    }
  }, [adminId, loadAdminData])

  const updateComplaintStatus = useCallback(
    async ({ issueId, status, category, priority, suggestedDepartment, note }) => {
      if (!adminId) {
        throw new Error('Administrator session is required.')
      }

      await updateIssueAsAdmin({
        issueId,
        adminUserId: adminId,
        status,
        category,
        priority,
        suggestedDepartment,
        note,
      })

      const nextState = await loadAdminData(adminId)
      setState(nextState)
    },
    [adminId, loadAdminData],
  )

  const complaints = useMemo(
    () => (adminId && state.resolvedAdminId === adminId ? state.complaints : []),
    [adminId, state],
  )
  const staffList = useMemo(
    () => (adminId && state.resolvedAdminId === adminId ? state.staffList : []),
    [adminId, state],
  )

  const assignStaffToComplaint = useCallback(
    async ({ issueId, staffId, category, priority, department, assignmentNote }) => {
      if (!adminId) {
        throw new Error('Administrator session is required.')
      }

      const staffMember = staffList.find((s) => s.id === staffId)
      if (!staffMember) {
        throw new Error('Please select a valid maintenance staff member.')
      }

      await assignIssueToStaff({
        issueId,
        staffId,
        staffName: staffMember.name,
        adminUserId: adminId,
        category,
        priority,
        suggestedDepartment: department || staffMember.department,
        note: assignmentNote,
      })

      const nextState = await loadAdminData(adminId)
      setState(nextState)
    },
    [adminId, loadAdminData, staffList],
  )

  const analyzeComplaintWithAi = useCallback(
    async ({ issueId, title, description }) => {
      const result = await requestComplaintAiAnalysis({ issueId, title, description })
      if (result.ok && adminId) {
        try {
          const nextState = await loadAdminData(adminId)
          setState(nextState)
        } catch {
          // Keep current state if background refresh fails; caller receives fresh AI result
        }
      }
      return result
    },
    [adminId, loadAdminData],
  )

  const loading = Boolean(adminId && state.resolvedAdminId !== adminId)
  const error =
    adminId && state.resolvedAdminId === adminId ? state.error : ''

  const selectedComplaint = useMemo(
    () => complaints.find((item) => item.id === selectedComplaintId) || null,
    [complaints, selectedComplaintId],
  )

  const value = {
    complaints,
    staffList,
    loading,
    error,
    refreshComplaints,
    updateComplaintStatus,
    assignStaffToComplaint,
    analyzeComplaintWithAi,
    searchQuery,
    setSearchQuery,
    selectedComplaint,
    openComplaintDetail: (id) => setSelectedComplaintId(id),
    closeComplaintDetail: () => setSelectedComplaintId(null),
  }

  return (
    <AdminSampleContext.Provider value={value}>
      {children}
    </AdminSampleContext.Provider>
  )
}
