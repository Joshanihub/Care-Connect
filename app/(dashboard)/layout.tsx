'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileText,
  Pill,
  Video,
  Stethoscope,
  Activity,
  MessageSquare,
  Bell,
  CreditCard,
  Settings,
  HelpCircle,
  LogOut,
  FlaskConical,
  HeartPulse,
  Clipboard,
  BarChart3,
  UserCircle
} from 'lucide-react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { profile, loading } = useAuth()

  if (loading || !profile) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <Stethoscope className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  const userRole = profile.role

  const mainNavItems = [
    { href: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, roles: ['admin', 'superadmin'] },
    { href: '/doctor', label: 'Doctor Dashboard', icon: Stethoscope, roles: ['doctor'] },
    { href: '/patient', label: 'Patient Dashboard', icon: HeartPulse, roles: ['patient'] },
    { href: '/nurse', label: 'Nurse Dashboard', icon: Clipboard, roles: ['nurse'] },
    { href: '/pharmacist', label: 'Pharmacy', icon: Pill, roles: ['pharmacist'] },
    { href: '/lab-technician', label: 'Lab Technician', icon: FlaskConical, roles: ['lab_technician'] },
  ]

  const featureNavItems = [
    { href: '/appointments', label: 'Appointments', icon: Calendar },
    { href: '/patients', label: 'Patients', icon: Users },
    { href: '/medical-records', label: 'Medical Records', icon: FileText },
    { href: '/prescriptions', label: 'Prescriptions', icon: Pill },
    { href: '/telemedicine', label: 'Telemedicine', icon: Video },
    { href: '/symptom-checker', label: 'Symptom Checker', icon: Activity },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
  ]

  const utilityNavItems = [
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/billing', label: 'Billing', icon: CreditCard },
    { href: '/profile', label: 'Profile', icon: UserCircle },
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/help', label: 'Help Center', icon: HelpCircle },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-gray-800">
          <Link href="/" className="flex items-center space-x-2">
            <Stethoscope className="h-6 w-6 text-blue-400" />
            <h2 className="text-xl font-bold">CareConnect</h2>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Main Dashboard */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Main</h3>
            <div className="space-y-1">
              {mainNavItems
                .filter(item => item.roles.includes(userRole))
                .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive(item.href)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Features</h3>
            <div className="space-y-1">
              {featureNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive(item.href)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Utilities */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Utilities</h3>
            <div className="space-y-1">
              {utilityNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive(item.href)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
          <Link
            href="/login"
            className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-gray-50">
        {children}
      </main>
    </div>
  )
}
