'use client'

import { createClient } from './supabase/client'
import { User } from '@supabase/supabase-js'

interface RememberedUser {
  email: string
  lastSeen: string
  name?: string
  avatar?: string
  role?: string
}

const REMEMBERED_USER_KEY = 'careconnect_remembered_user'
const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes in milliseconds

export class SessionPersistence {
  private static getClient() {
    try {
      return createClient()
    } catch (err) {
      // createClient throws on the server; return null so imports are safe during SSR
      return null as any
    }
  }

  /**
   * Save user information for future sessions
   */
  static async saveRememberedUser(user: User, profile?: any) {
    if (!user.email) return

    const rememberedUser: RememberedUser = {
      email: user.email,
      lastSeen: new Date().toISOString(),
      name: profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}`.trim() : undefined,
      avatar: profile?.avatar_url,
      role: profile?.role
    }

    // Store in localStorage
    try {
      localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(rememberedUser))
    } catch (error) {
      console.warn('Failed to save remembered user:', error)
    }
  }

  /**
   * Get remembered user information
   */
  static getRememberedUser(): RememberedUser | null {
    try {
      const stored = localStorage.getItem(REMEMBERED_USER_KEY)
      if (!stored) return null

      const user: RememberedUser = JSON.parse(stored)

      // Check if user was seen recently (within last 30 days)
      const lastSeen = new Date(user.lastSeen)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

      if (lastSeen < thirtyDaysAgo) {
        this.clearRememberedUser()
        return null
      }

      return user
    } catch (error) {
      console.warn('Failed to get remembered user:', error)
      return null
    }
  }

  /**
   * Clear remembered user information
   */
  static clearRememberedUser() {
    try {
      localStorage.removeItem(REMEMBERED_USER_KEY)
    } catch (error) {
      console.warn('Failed to clear remembered user:', error)
    }
  }

  /**
   * Update last seen timestamp
   */
  static updateLastSeen() {
    const rememberedUser = this.getRememberedUser()
    if (rememberedUser) {
      rememberedUser.lastSeen = new Date().toISOString()
      localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(rememberedUser))
    }
  }

  /**
   * Check if user should be remembered (active within session timeout)
   */
  static shouldRememberUser(): boolean {
    const rememberedUser = this.getRememberedUser()
    if (!rememberedUser) return false

    const lastSeen = new Date(rememberedUser.lastSeen)
    const sessionExpired = Date.now() - lastSeen.getTime() > SESSION_TIMEOUT

    return !sessionExpired
  }

  /**
   * Get time since last session
   */
  static getTimeSinceLastSession(): string {
    const rememberedUser = this.getRememberedUser()
    if (!rememberedUser) return ''

    const lastSeen = new Date(rememberedUser.lastSeen)
    const now = new Date()
    const diffMs = now.getTime() - lastSeen.getTime()

    const minutes = Math.floor(diffMs / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) {
      return days === 1 ? 'yesterday' : `${days} days ago`
    } else if (hours > 0) {
      return hours === 1 ? 'an hour ago' : `${hours} hours ago`
    } else if (minutes > 0) {
      return minutes === 1 ? 'a minute ago' : `${minutes} minutes ago`
    } else {
      return 'just now'
    }
  }

  /**
   * Auto-signin attempt for remembered users
   */
  static async attemptAutoSignIn(): Promise<{ success: boolean; needsPassword: boolean; user?: RememberedUser }> {
    const rememberedUser = this.getRememberedUser()

    if (!rememberedUser || !this.shouldRememberUser()) {
      return { success: false, needsPassword: false }
    }

    try {
      // Check if there's an active session (only available on client)
      const supabase = this.getClient()
      if (!supabase) return { success: false, needsPassword: true, user: rememberedUser }

      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user?.email === rememberedUser.email) {
        // User is already signed in
        this.updateLastSeen()
        return { success: true, needsPassword: false, user: rememberedUser }
      }

      // No active session, but user was recently active
      return { success: false, needsPassword: true, user: rememberedUser }
    } catch (error) {
      return { success: false, needsPassword: true, user: rememberedUser }
    }
  }

  /**
   * Handle successful sign in
   */
  static async handleSuccessfulSignIn(user: User, profile?: any) {
    await this.saveRememberedUser(user, profile)
  }

  /**
   * Handle sign out
   */
  static handleSignOut() {
    // Keep remembered user data but update last seen
    const rememberedUser = this.getRememberedUser()
    if (rememberedUser) {
      rememberedUser.lastSeen = new Date().toISOString()
      localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(rememberedUser))
    }
  }
}
