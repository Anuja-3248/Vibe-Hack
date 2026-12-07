import { useCallback, useEffect, useMemo, useState } from 'react'
import { SAMPLE_STAFF_PROFILE } from '../data/staffSampleData'
import {
  acknowledgeAssignedIssue,
  addStaffWorkNote,
  fetchStaffAssignedIssues,
  formatDbError,
  updateIssueStatusAsStaff,
} from '../services/complaintService'
import { supabase } from '../supabaseClient'
import { getInitials, useAuth } from './authContextObject'
import { StaffSampleContext } from './staffSampleContextObject'

/**
 * Provides live Supabase assignments, real work-note logging, and status transitions
 * (`Assigned -> In Progress -> Resolved`) for the authenticated Maintenance Staff user.
 */
export function StaffSampleProvider({ children }) {
  const { user, profile, role } = useAuth()
  const staffId = role === 'maintenance' ? user?.id ?? null : null

  const [state, setState] = useState({
    resolvedStaffId: null,
    tasks: [],
    error: '',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const staffProfile = useMemo(() => {
    const fullName =
      profile?.full_name || user?.email?.split('@')[0] || SAMPLE_STAFF_PROFILE.fullName
    const email = profile?.email || user?.email || SAMPLE_STAFF_PROFILE.email
    return {
      ...SAMPLE_STAFF_PROFILE,
      id: profile?.id || SAMPLE_STAFF_PROFILE.id,
      fullName,
      initials: getInitials(fullName, email),
      email,
      department: profile?.department || SAMPLE_STAFF_PROFILE.department,
    }
  }, [profile, user?.email])

  const loadTasks = useCallback(async (targetStaffId) => {
    const tasks = await fetchStaffAssignedIssues(targetStaffId)
    return {
      resolvedStaffId: targetStaffId,
      tasks,
      error: '',
    }
  }, [])

  useEffect(() => {
    if (!staffId) return undefined
    let cancelled = false

    loadTasks(staffId)
      .then((nextState) => {
        if (!cancelled) {
          setState(nextState)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            resolvedStaffId: staffId,
            tasks: [],
            error: formatDbError(err, 'Failed to load assigned complaints.'),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [staffId, loadTasks])

  // Auto-sync on window focus and Realtime changes to assignments/issues/updates
  useEffect(() => {
    if (!staffId || typeof window === 'undefined') return undefined

    const syncNow = () => {
      loadTasks(staffId)
        .then((nextState) => setState(nextState))
        .catch(() => {})
    }

    window.addEventListener('focus', syncNow)

    const channel = supabase
      .channel(`staff-sync-${staffId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assignments',
          filter: `staff_id=eq.${staffId}`,
        },
        syncNow,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'issues' },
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
  }, [staffId, loadTasks])

  const refreshTasks = useCallback(async () => {
    if (!staffId) return
    setState((prev) => ({ ...prev, resolvedStaffId: null, error: '' }))
    try {
      const nextState = await loadTasks(staffId)
      setState(nextState)
    } catch (err) {
      setState({
        resolvedStaffId: staffId,
        tasks: [],
        error: formatDbError(err, 'Failed to load assigned complaints.'),
      })
    }
  }, [staffId, loadTasks])

  const loading = Boolean(staffId && state.resolvedStaffId !== staffId)
  const tasks = useMemo(
    () => (staffId && state.resolvedStaffId === staffId ? state.tasks : []),
    [staffId, state],
  )
  const error =
    staffId && state.resolvedStaffId === staffId ? state.error : ''

  const acknowledgeTask = useCallback(
    async (issueId) => {
      if (!staffId) {
        throw new Error('Maintenance staff session is required.')
      }
      const target = tasks.find((item) => item.id === issueId)
      await acknowledgeAssignedIssue({
        issueId,
        staffUserId: staffId,
        currentStatus: target?.status || 'Assigned',
      })
      const nextState = await loadTasks(staffId)
      setState(nextState)
    },
    [staffId, tasks, loadTasks],
  )

  const addWorkNote = useCallback(
    async (issueId, noteText) => {
      if (!staffId) {
        throw new Error('Maintenance staff session is required.')
      }
      const target = tasks.find((item) => item.id === issueId)
      await addStaffWorkNote({
        issueId,
        staffUserId: staffId,
        currentStatus: target?.status || 'In Progress',
        note: noteText,
      })
      const nextState = await loadTasks(staffId)
      setState(nextState)
    },
    [staffId, tasks, loadTasks],
  )

  const updateTaskStatus = useCallback(
    async ({ taskId, nextStatus, noteText }) => {
      if (!staffId) {
        throw new Error('Maintenance staff session is required.')
      }
      await updateIssueStatusAsStaff({
        issueId: taskId,
        staffUserId: staffId,
        nextStatus,
        note: noteText,
      })
      const nextState = await loadTasks(staffId)
      setState(nextState)
    },
    [staffId, loadTasks],
  )

  const selectedTask = useMemo(
    () => tasks.find((item) => item.id === selectedTaskId) || null,
    [tasks, selectedTaskId],
  )

  const value = {
    tasks,
    staffProfile,
    loading,
    error,
    refreshTasks,
    searchQuery,
    setSearchQuery,
    selectedTask,
    openTaskDetail: (id) => setSelectedTaskId(id),
    closeTaskDetail: () => setSelectedTaskId(null),
    acknowledgeTask,
    addWorkNote,
    updateTaskStatus,
  }

  return (
    <StaffSampleContext.Provider value={value}>
      {children}
    </StaffSampleContext.Provider>
  )
}
