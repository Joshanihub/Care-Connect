'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { 
  Menu, 
  X, 
  Bell, 
  Settings, 
  Calendar, 
  Users, 
  Home, 
  FileText, 
  Stethoscope, 
  Pill, 
  TestTube,
  Video,
  BarChart3,
  LogOut,
  User
} from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { NotificationCenter } from '@/components/notifications/notification-center'

interface MobileLayoutProps {
  children: React.ReactNode
  title?: string
  showNotifications?: boolean
  showBackButton?: boolean
  onBackClick?: () => void
}

interface NavItem {
  icon: React.ReactNode
  label: string
  href: string
  badge?: number
  onClick?: () => void
}

export function MobileLayout({ 
  children, 
  title, 
  showNotifications = true, 
  showBackButton = false,
  onBackClick 
}: MobileLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuth()

  const getNavigationItems = (): NavItem[] => {
    const items: NavItem[] = [
      {
        icon: <Home className="h-5 w-5" />,
        label: 'Dashboard',
        href: profile?.role === 'patient' ? '/dashboard/patient' : 
              profile?.role === 'doctor' ? '/dashboard/doctor' : 
              profile?.role === 'admin' ? '/dashboard/admin' : '/dashboard',
      },
    ]

    if (profile?.role === 'patient') {
      items.push(
        {
          icon: <Calendar className="h-5 w-5" />,
          label: 'Appointments',
          href: '/dashboard/patient/appointments',
        },
        {
          icon: <FileText className="h-5 w-5" />,
          label: 'Medical Records',
          href: '/dashboard/patient/records',
        },
        {
          icon: <Pill className="h-5 w-5" />,
          label: 'Prescriptions',
          href: '/dashboard/patient/prescriptions',
        },
        {
          icon: <TestTube className="h-5 w-5" />,
          label: 'Lab Results',
          href: '/dashboard/patient/lab-results',
        }
      )
    } else if (profile?.role === 'doctor') {
      items.push(
        {
          icon: <Calendar className="h-5 w-5" />,
          label: 'Schedule',
          href: '/dashboard/doctor/schedule',
        },
        {
          icon: <Users className="h-5 w-5" />,
          label: 'Patients',
          href: '/dashboard/doctor/patients',
        },
        {
          icon: <FileText className="h-5 w-5" />,
          label: 'Medical Records',
          href: '/dashboard/doctor/records',
        },
        {
          icon: <Pill className="h-5 w-5" />,
          label: 'Prescriptions',
          href: '/dashboard/doctor/prescriptions',
        },
        {
          icon: <TestTube className="h-5 w-5" />,
          label: 'Lab Orders',
          href: '/dashboard/doctor/lab-orders',
        }
      )
    } else if (profile?.role === 'admin') {
      items.push(
        {
          icon: <Users className="h-5 w-5" />,
          label: 'Staff',
          href: '/dashboard/admin/staff',
        },
        {
          icon: <Calendar className="h-5 w-5" />,
          label: 'Appointments',
          href: '/dashboard/admin/appointments',
        },
        {
          icon: <BarChart3 className="h-5 w-5" />,
          label: 'Analytics',
          href: '/dashboard/admin/analytics',
        },
        {
          icon: <Settings className="h-5 w-5" />,
          label: 'Settings',
          href: '/dashboard/admin/settings',
        }
      )
    }

    return items
  }

  const handleNavigation = (href: string) => {
    window.location.href = href
    setIsMenuOpen(false)
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {showBackButton && (
              <Button variant="ghost" size="sm" onClick={onBackClick}>
                <X className="h-4 w-4" />
              </Button>
            )}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Stethoscope className="h-4 w-4 text-white" />
                    </div>
                    CareConnect
                  </SheetTitle>
                </SheetHeader>
                
                <div className="flex-1 overflow-y-auto">
                  {/* User Profile */}
                  <div className="p-4 border-b">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {profile?.first_name} {profile?.last_name}
                        </p>
                        <p className="text-sm text-gray-500 capitalize">
                          {profile?.role?.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation */}
                  <nav className="p-4">
                    <div className="space-y-1">
                      {getNavigationItems().map((item, index) => (
                        <button
                          key={index}
                          onClick={() => handleNavigation(item.href)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          {item.icon}
                          <span className="flex-1">{item.label}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="text-xs">
                              {item.badge}
                            </Badge>
                          )}
                        </button>
                      ))}
                    </div>
                  </nav>

                  {/* Sign Out */}
                  <div className="p-4 border-t">
                    <button
                      onClick={signOut}
                      className="w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg hover:bg-gray-100 transition-colors text-red-600"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold truncate">{title || 'CareConnect'}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showNotifications && <NotificationCenter />}
            <Button variant="ghost" size="sm">
              <Video className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-4">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex justify-around">
          {getNavigationItems().slice(0, 4).map((item, index) => (
            <button
              key={index}
              onClick={() => handleNavigation(item.href)}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors relative"
            >
              {item.icon}
              <span className="text-xs">{item.label}</span>
              {item.badge && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                  {item.badge}
                </Badge>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MobileCard({ children, title, subtitle, actions }: {
  children: any
  title?: string
  subtitle?: string
  actions?: any
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
      {(title || subtitle || actions) && (
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {title && (
              <h3 className="font-medium text-gray-900 truncate">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500">{subtitle}</p>
            )}
          </div>
          {actions && (
            <div className="flex items-center gap-2 ml-4">
              {actions}
            </div>
          )}
        </div>
      )}
      <div className="space-y-2">
        {children}
      </div>
    </div>
  )
}

export function MobileList({ children, title, emptyMessage }: {
  children: React.ReactNode
  title?: string
  emptyMessage?: string
}) {
  return (
    <div className="space-y-4">
      {title && (
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      )}
      <div className="space-y-3">
        {children}
        {React.Children.count(children) === 0 && emptyMessage && (
          <div className="text-center py-8 text-gray-500">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  )
}

export function MobileStatCard({ 
  label, 
  value, 
  change, 
  icon, 
  color = 'blue' 
}: {
  label: string
  value: string | number
  change?: number
  icon: React.ReactNode
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple'
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
  }

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change}%
            </p>
          )}
        </div>
        <div className="ml-4">
          {icon}
        </div>
      </div>
    </div>
  )
}

export function MobileButton({ 
  children, 
  variant = 'primary', 
  size = 'default', 
  fullWidth = false,
  onClick,
  disabled = false,
  icon
}: {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'default' | 'lg'
  fullWidth?: boolean
  onClick?: () => void
  disabled?: boolean
  icon?: React.ReactNode
}) {
  const baseClasses = "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"
  
  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500",
    outline: "border border-gray-300 bg-white hover:bg-gray-50 focus:ring-gray-500",
    ghost: "hover:bg-gray-100 focus:ring-gray-500",
    destructive: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
  }

  const sizeClasses = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
    lg: "h-12 px-6 text-lg",
  }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  )
}

export function MobileAlert({ 
  children, 
  variant = 'info',
  title 
}: {
  children: React.ReactNode
  variant?: 'info' | 'warning' | 'error' | 'success'
  title?: string
}) {
  const variantClasses = {
    info: "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    error: "bg-red-50 border-red-200 text-red-800",
    success: "bg-green-50 border-green-200 text-green-800",
  }

  return (
    <div className={`p-4 rounded-lg border ${variantClasses[variant]}`}>
      {title && (
        <h4 className="font-medium mb-2">{title}</h4>
      )}
      <div className="text-sm">
        {children}
      </div>
    </div>
  )
}

// Responsive utilities
export function useResponsive() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return {
    isMobile,
    isTablet: typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024,
    isDesktop: typeof window !== 'undefined' && window.innerWidth >= 1024,
  }
}
