'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { SessionPersistence } from '@/lib/session-persistence-server'
import { User } from '@supabase/supabase-js'
import { Database } from '@/types/database'
import { supabase } from '@/lib/supabase/client'

type Profile = Database['public']['Tables']['profiles']['Row'] & {
  organizations?: {
    name: string
    slug: string
  } | null
}

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  error: Error | null
  signIn: (email: string, password: string) => Promise<any>
  signUp: (email: string, password: string, role: string, firstName: string, lastName: string, organizationName?: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    // Get initial session with timeout
    const getSession = async () => {
      try {
        const session = await SessionPersistence.getSession()
        setUser(session?.user ?? null)
        
        if (session?.user) {
          // Optimistic: set loading to false immediately after getting session
          setLoading(false)
          await fetchProfile(session.user.id)
          // Update last seen for remembered users
          await SessionPersistence.updateLastSeen()
        } else {
          setLoading(false)
        }
      } catch (error) {
        console.error('Session error:', error)
        setLoading(false)
      }
    }

    // Add timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Auth loading timeout - setting loading to false')
        setLoading(false)
      }
    }, 2000)

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = SessionPersistence.onAuthStateChange(async (event: any, session: any) => {
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await fetchProfile(session.user.id)
        // Update last seen for remembered users
        await SessionPersistence.updateLastSeen()
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [loading])

  const fetchProfile = async (userId: string) => {
    try {
      const client = await supabase()
      if (!client) {
        throw new Error('Supabase client not available')
      }
      
      const { data, error } = await client
        .from('profiles')
        .select('*, organizations(name, slug)')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching profile:', error.message, error.code, error.details)
        if (error.code === 'PGRST116') { // Record not found
          setError(new Error('Your account exists but your clinical profile is missing. This can happen if registration was interrupted. Please try registering again.'))
        } else {
          setError(new Error('We encountered a database error while loading your profile.'))
        }
        return
      }

      setProfile(data as Profile)
      setError(null)
    } catch (err: any) {
      console.error('Unexpected error fetching profile:', err)
      setError(err)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const result = await SessionPersistence.signInWithPassword(email, password)

      // The result is the data object directly, which contains user, session, etc.
      const user = result.user

      // Save user info for session persistence
      if (user) {
        // Update user state immediately
        setUser(user)
        
        // Fetch profile to save complete user info
        const { data: profile } = await SessionPersistence.getUserProfile(user.id)
        
        setProfile(profile as Profile)
        SessionPersistence.handleSuccessfulSignIn(user, profile)
        
        // Return success with user for redirect handling
        return { data: result, user }
      } else {
        return { data: result }
      }
    } catch (err: any) {
      console.error('Error in signIn:', err)
      throw err
    }
  }

  const signUp = async (
    email: string,
    password: string,
    role: string,
    firstName: string,
    lastName: string,
    organizationName?: string
  ) => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        role,
        firstName,
        lastName,
        organizationName,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to sign up')
    }
  }

  const signOut = async () => {
    console.log('AuthContext: signOut called')
    
    try {
      // Sign out from Supabase
      const client = await supabase()
      if (!client) {
        console.error('Supabase client not available for sign out')
      } else {
        const { error } = await client.auth.signOut()
        
        if (error) {
          console.error('AuthContext: Supabase signOut error:', error)
          
          // Don't throw error for common Supabase issues that still clear session
          if (error.message?.includes('Bad Request') || error.status === 400) {
            console.warn('Ignoring Supabase 400 error - session still cleared')
          } else {
            throw error
          }
        } else {
          console.log('AuthContext: Supabase signOut successful')
        }
      }
    } catch (error: any) {
      console.error('AuthContext: Unexpected signOut error:', error)
    }
    
    // Handle session persistence
    SessionPersistence.handleSignOut()
    
    // Always clear local state regardless of Supabase response
    console.log('AuthContext: Clearing local state')
    setUser(null)
    setProfile(null)
    setError(null)
    
    console.log('AuthContext: Sign out completed')
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id)
    }
  }

  const value = {
    user,
    profile,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
