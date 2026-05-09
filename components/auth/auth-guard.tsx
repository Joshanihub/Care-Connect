'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'

interface AuthGuardProps {
  children: ReactNode
  allowedRoles?: string[]
  requireVerification?: boolean
  fallbackPath?: string
}

export function AuthGuard({ 
  children, 
  allowedRoles, 
  requireVerification = true,
  fallbackPath 
}: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, profile, loading } = useAuth()

  useEffect(() => {
    if (loading) return

    // Not authenticated - redirect to login
    if (!user) {
      const loginUrl = `/login?redirectTo=${encodeURIComponent(pathname)}`
      router.push(loginUrl)
      return
    }

    // No profile - redirect to complete registration
    if (!profile) {
      router.push('/register')
      return
    }

    // Email verification required but not verified
    if (requireVerification && !profile.is_verified) {
      router.push('/verify-email')
      return
    }

    // Role-based access check
    if (allowedRoles && !allowedRoles.includes(profile.role)) {
      // Redirect to appropriate dashboard based on role
      const dashboardPath = getDashboardPath(profile.role)
      router.push(dashboardPath)
      return
    }

    // Custom fallback path
    if (fallbackPath && pathname !== fallbackPath) {
      router.push(fallbackPath)
      return
    }
  }, [user, profile, loading, pathname, allowedRoles, requireVerification, fallbackPath, router])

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

  // Don't render if access checks fail
  if (!user || !profile || (requireVerification && !profile.is_verified)) {
    return null
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return null
  }

  return <>{children}</>
}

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

// Specific auth guards for different scenarios
export function AdminGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['admin', 'superadmin']}>
      {children}
    </AuthGuard>
  )
}

export function DoctorGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['doctor']}>
      {children}
    </AuthGuard>
  )
}

export function PatientGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['patient']}>
      {children}
    </AuthGuard>
  )
}

export function NurseGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['nurse']}>
      {children}
    </AuthGuard>
  )
}

export function PharmacistGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['pharmacist']}>
      {children}
    </AuthGuard>
  )
}

export function LabTechnicianGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['lab_technician']}>
      {children}
    </AuthGuard>
  )
}

// Multi-role guards
export function ClinicalGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['doctor', 'nurse']}>
      {children}
    </AuthGuard>
  )
}

export function AllStaffGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allowedRoles={['doctor', 'nurse', 'pharmacist', 'lab_technician', 'admin', 'superadmin']}>
      {children}
    </AuthGuard>
  )
}

export function AllUsersGuard({ children }: { children: ReactNode }) {
  return (
    <AuthGuard requireVerification={true}>
      {children}
    </AuthGuard>
  )
}
