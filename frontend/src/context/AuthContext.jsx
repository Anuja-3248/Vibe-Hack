import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { AuthContext, VALID_ROLES } from './authContextObject'

/**
 * Provides live Supabase session, authoritative user profile from public.profiles,
 * role-based routing helpers, and real auth actions across CAMPORA.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [profileState, setProfileState] = useState({
    resolvedUserId: null,
    data: null,
    error: '',
  })
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)

  const queryProfile = useCallback(async (targetUserId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, department, created_at')
        .eq('id', targetUserId)
        .maybeSingle()

      if (error) {
        return {
          resolvedUserId: targetUserId,
          data: null,
          error:
            'Unable to verify your user profile permissions. Please sign out and try again.',
        }
      }

      if (!data) {
        return {
          resolvedUserId: targetUserId,
          data: null,
          error:
            'Your user profile record was not found. Please contact campus administration to complete account provisioning.',
        }
      }

      if (!VALID_ROLES.includes(data.role)) {
        return {
          resolvedUserId: targetUserId,
          data: null,
          error:
            'Your account has an unrecognized role assignment. Access has been restricted for security.',
        }
      }

      return {
        resolvedUserId: targetUserId,
        data,
        error: '',
      }
    } catch {
      return {
        resolvedUserId: targetUserId,
        data: null,
        error: 'Failed to load your campus profile. Please retry.',
      }
    }
  }, [])

  // Bootstrap initial session and subscribe to Supabase Auth state changes.
  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        setSession(error ? null : (data?.session ?? null))
        setAuthReady(true)
      })
      .catch(() => {
        if (!active) return
        setSession(null)
        setAuthReady(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false)
        setProfileState({ resolvedUserId: null, data: null, error: '' })
      }

      setSession(nextSession ?? null)
      setAuthReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const activeUserId = session?.user?.id ?? null

  // Fetch authoritative profile row asynchronously whenever the signed-in user changes.
  useEffect(() => {
    if (!authReady || !activeUserId) {
      return undefined
    }

    let cancelled = false
    queryProfile(activeUserId).then((result) => {
      if (!cancelled) {
        setProfileState(result)
      }
    })

    return () => {
      cancelled = true
    }
  }, [authReady, activeUserId, queryProfile])

  const signIn = useCallback(async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      throw error
    }

    return data
  }, [])

  const signUpStudent = useCallback(async ({ fullName, email, password }) => {
    const redirectOrigin =
      typeof window !== 'undefined' ? window.location.origin : ''

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: redirectOrigin ? `${redirectOrigin}/login` : undefined,
        // Never allow client-supplied admin/maintenance role selection.
        data: {
          full_name: fullName.trim(),
        },
      },
    })

    if (error) {
      throw error
    }

    return data
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    setSession(null)
    setProfileState({ resolvedUserId: null, data: null, error: '' })
    setIsPasswordRecovery(false)
    if (error) {
      throw error
    }
  }, [])

  const sendPasswordReset = useCallback(async (email) => {
    const redirectOrigin =
      typeof window !== 'undefined' ? window.location.origin : ''

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectOrigin ? `${redirectOrigin}/reset-password` : undefined,
    })

    if (error) {
      throw error
    }
  }, [])

  const updatePassword = useCallback(async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      throw error
    }

    setIsPasswordRecovery(false)
    return data
  }, [])

  const updateOwnProfile = useCallback(
    async ({ fullName, department }) => {
      if (!activeUserId) {
        throw new Error('You must be signed in to update your profile.')
      }

      const payload = {}
      if (typeof fullName === 'string') {
        payload.full_name = fullName.trim()
      }
      if (typeof department === 'string') {
        payload.department = department.trim() || null
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', activeUserId)
        .select('id, email, full_name, role, department, created_at')
        .single()

      if (error) {
        throw error
      }

      setProfileState({
        resolvedUserId: activeUserId,
        data,
        error: '',
      })
      return data
    },
    [activeUserId],
  )

  const refreshProfile = useCallback(async () => {
    if (!activeUserId) {
      setProfileState({ resolvedUserId: null, data: null, error: '' })
      return null
    }
    const result = await queryProfile(activeUserId)
    setProfileState(result)
    return result.data
  }, [activeUserId, queryProfile])

  const user = session?.user ?? null
  const isProfileSynced = Boolean(activeUserId && profileState.resolvedUserId === activeUserId)
  const profile = isProfileSynced ? profileState.data : null
  const profileError = isProfileSynced ? profileState.error : ''
  const role = profile?.role ?? null
  const loading = !authReady || (Boolean(activeUserId) && !isProfileSynced)

  const value = {
    session,
    user,
    profile,
    role,
    loading,
    authReady,
    profileError,
    isPasswordRecovery,
    signIn,
    signUpStudent,
    signOut,
    sendPasswordReset,
    updatePassword,
    updateOwnProfile,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
