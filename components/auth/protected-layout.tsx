'use client'

import { ReactNode } from 'react'
import { RouteProtection } from './route-protection'

interface ProtectedLayoutProps {
  children: ReactNode
  requiredRole?: string | string[]
  redirectTo?: string
}

export function ProtectedLayout({ 
  children, 
  requiredRole, 
  redirectTo 
}: ProtectedLayoutProps) {
  return (
    <RouteProtection 
      requiredRole={requiredRole}
      redirectTo={redirectTo}
    >
      {children}
    </RouteProtection>
  )
}
