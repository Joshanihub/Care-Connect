'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'

interface RouteProtectionProps {
  children: React.ReactNode
  requiredRole?: string | string[]
  redirectTo?: string
}

export function RouteProtection({ 
  children, 
  requiredRole, 
  redirectTo 
}: RouteProtectionProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, profile, loading } = useAuth()

  useEffect(() => {
    // Don't do anything while loading
    if (loading) return

    // If no user, redirect to login
    if (!user) {
      const loginUrl = `/login${redirectTo ? `?redirectTo=${redirectTo}` : ''}`
      router.push(loginUrl)
      return
    }

    // If user exists but no profile, they need to complete registration
    if (user && !profile) {
      router.push('/register')
      return
    }

    // If user exists but profile is not verified
    if (profile && !profile.is_verified) {
      router.push('/verify-email')
      return
    }

    // Check role-based access
    if (requiredRole && profile) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
      if (!roles.includes(profile.role)) {
        // Redirect to appropriate dashboard based on role
        const dashboardPath = getDashboardPath(profile.role)
        router.push(dashboardPath)
        return
      }
    }
  }, [user, profile, loading, pathname, requiredRole, redirectTo, router])

  // Show loading state
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="relative inline-block">
            <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
          </div>
          <p className="text-lg font-medium text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    )
  }

  // Don't render children if user is not authenticated or authorized
  if (!user || !profile || (profile && !profile.is_verified)) {
    return null
  }

  // Check role access
  if (requiredRole && profile) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
    if (!roles.includes(profile.role)) {
      return null
    }
  }

  return <>{children}</>
}

// Helper function to get dashboard path based on role
function getDashboardPath(role: string): string {
  switch (role) {
    case 'patient':
      return '/patient'
    case 'doctor':
      return '/doctor'
    case 'nurse':
      return '/nurse'
    case 'pharmacist':
      return '/pharmacist'
    case 'lab_technician':
      return '/lab-technician'
    case 'admin':
    case 'superadmin':
      return '/admin'
    default:
      return '/dashboard'
  }
}

// Hook for easy access to route protection
export function useRouteProtection(requiredRole?: string | string[]) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  const hasAccess = () => {
    if (loading) return false
    if (!user || !profile) return false
    if (profile && !profile.is_verified) return false
    
    if (requiredRole) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
      return roles.includes(profile.role)
    }
    
    return true
  }

  const redirectToCorrectPlace = () => {
    if (!user) {
      router.push('/login')
    } else if (!profile) {
      router.push('/register')
    } else if (!profile.is_verified) {
      router.push('/verify-email')
    } else if (requiredRole) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
      if (!roles.includes(profile.role)) {
        router.push(getDashboardPath(profile.role))
      }
    }
  }

  return {
    hasAccess,
    redirectToCorrectPlace,
    user,
    profile,
    loading
  }
}
