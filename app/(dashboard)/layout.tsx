'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/auth-context'
import { ErrorFallback } from '@/components/error-fallback'
import { VerificationGate } from '@/components/verification-gate'
import { CommandCenter } from '@/components/command-center'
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
  UserCircle,
  Search,
  ChevronRight,
  Menu,
  X,
  ShieldCheck,
  Command,
  MapPin,
  BellRing,
  Check,
  Heart,
  AlertTriangle
} from 'lucide-react'
import { NotificationCenter } from '@/components/notifications/notification-center'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { profile, loading, error: authError, signOut } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [localError, setLocalError] = useState<Error | null>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!loading && !profile && !authError) {
        setLocalError(new Error('Initializing took longer than expected. This might be a connection issue.'))
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [loading, profile, authError])

  const displayError = authError || localError

  if (displayError) {
    return (
      <div className="flex h-screen items-center justify-center bg-background p-6">
        <ErrorFallback 
          title="Clinical Sync Failed" 
          description={displayError.message}
          reset={() => {
            setLocalError(null)
            window.location.reload()
          }} 
          onResetSession={signOut}
        />
      </div>
    )
  }

  if (loading || !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="relative inline-block">
            <Stethoscope className="h-16 w-16 text-primary animate-pulse" />
            <motion.div 
              className="absolute -inset-4 rounded-full border-2 border-primary/20"
              animate={{ scale: [1, 1.2, 1], opacity: [0, 0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          <p className="text-lg font-medium text-muted-foreground animate-pulse">Syncing Clinical Data...</p>
        </div>
      </div>
    )
  }

  const userRole = profile.role
  const userName = `${profile.first_name} ${profile.last_name}`

  const handleSignOut = async () => {
    try {
      await signOut()
      toast({ title: 'Signed out', description: 'See you again soon!' })
      
      // Force redirect immediately after successful signout
      router.push('/login')
    } catch (error: any) {
      toast({ title: 'Error', description: 'Failed to sign out properly', variant: 'destructive' })
      
      // Still redirect even on error
      router.push('/login')
    }
  }

  const mainNavItems = [
    { href: '/admin', label: 'Admin Panel', icon: ShieldCheck, roles: ['admin', 'superadmin'] },
    { href: '/doctor', label: 'Clinical Hub', icon: Stethoscope, roles: ['doctor'] },
    { href: '/patient', label: 'Health Portal', icon: HeartPulse, roles: ['patient'] },
    { href: '/nurse', label: 'Nursing Station', icon: Clipboard, roles: ['nurse'] },
    { href: '/pharmacist', label: 'Pharmacy', icon: Pill, roles: ['pharmacist'] },
    { href: '/lab-technician', label: 'Lab Results', icon: FlaskConical, roles: ['lab_technician'] },
  ]

  const featureNavItems = [
    { href: '/appointments', label: 'Appointments', icon: Calendar, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin'] },
    { href: '/patients', label: 'Patients', icon: Users, roles: ['doctor', 'nurse', 'admin', 'superadmin'] },
    { href: '/medical-records', label: 'Medical Records', icon: FileText, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin'] },
    { href: '/clinic-locator', label: 'Clinic Locator', icon: MapPin, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician'] },
    { href: '/telemedicine', label: 'Telemedicine', icon: Video, roles: ['patient', 'doctor'] },
    { href: '/symptom-checker', label: 'AI Symptom Checker', icon: Activity, roles: ['patient'] },
    { href: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['admin', 'superadmin'] },
    { href: '/messages', label: 'Messages', icon: MessageSquare, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician'] },
  ]

  const utilityNavItems = [
    { href: '/notifications', label: 'Notifications', icon: Bell, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician'] },
    { href: '/billing', label: 'Payments & Billing', icon: CreditCard, roles: ['patient', 'admin', 'superadmin'] },
    { href: '/pricing', label: 'Pricing Plans', icon: CreditCard, roles: ['patient', 'admin', 'superadmin'] },
    { href: '/profile', label: 'My Profile', icon: UserCircle, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician'] },
    { href: '/settings', label: 'Settings', icon: Settings, roles: ['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician'] },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <CommandCenter />
      
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="w-72 bg-slate-900 text-white flex flex-col relative z-50 border-r border-slate-800"
          >
            {/* Logo Section */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <Link href="/" className="flex items-center space-x-3 group">
                <div className="bg-primary/20 p-2 rounded-xl group-hover:bg-primary/30 transition-colors">
                  <Stethoscope className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">CareConnect</h2>
              </Link>
              <Button variant="ghost" size="icon" className="text-slate-400 lg:hidden" onClick={() => setIsSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-hide">
              {/* Dashboard Role-specific */}
              <div className="space-y-2">
                <h3 className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Main Workspace</h3>
                {mainNavItems
                  .filter(item => item.roles.includes(userRole))
                  .map((item) => (
                    <NavItem key={item.href} item={item} isActive={isActive(item.href)} />
                  ))}
              </div>

              {/* Core Features */}
              <div className="space-y-2">
                <h3 className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Clinical Tools</h3>
                {featureNavItems
                  .filter(item => item.roles.includes(userRole))
                  .map((item) => (
                    <NavItem key={item.href} item={item} isActive={isActive(item.href)} />
                  ))}
              </div>

              {/* Utility Tools */}
              <div className="space-y-2">
                <h3 className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Administration</h3>
                {utilityNavItems
                  .filter(item => item.roles.includes(userRole))
                  .map((item) => (
                    <NavItem key={item.href} item={item} isActive={isActive(item.href)} />
                  ))}
              </div>
            </nav>

            {/* User Profile Summary */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/50 backdrop-blur-xl">
              <div className="flex items-center space-x-3 p-2 rounded-xl hover:bg-slate-800 transition-colors mb-2">
                <Avatar className="h-10 w-10 border-2 border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {profile.first_name?.[0]}{profile.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{userName}</p>
                  <p className="text-xs text-slate-400 capitalize">{userRole}</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
                onClick={handleSignOut}
              >
                <LogOut className="mr-3 h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Header Bar */}
        <header className={`h-16 flex items-center justify-between px-6 sticky top-0 z-40 transition-all ${scrolled ? 'bg-white/80 backdrop-blur-md border-b shadow-sm' : 'bg-transparent'}`}>
          <div className="flex items-center space-x-4">
            {!isSidebarOpen && (
              <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
            )}
            <div className="relative group lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <div 
                className="w-full bg-slate-100 hover:bg-slate-200 transition-colors rounded-full pl-10 pr-4 py-2 text-sm text-slate-500 flex items-center justify-between cursor-pointer border-none"
                onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
              >
                <span>Search patient, record or command...</span>
                <kbd className="hidden sm:flex items-center gap-1 bg-white px-2 py-0.5 rounded border text-[10px] font-bold">
                  <Command className="h-3 w-3" /> K
                </kbd>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium border border-emerald-100 animate-pulse-slow">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span>Clinic Online</span>
            </div>
            
            <NotificationCenter />
            
            <Badge variant="outline" className="hidden lg:flex border-primary/20 text-primary bg-primary/5 uppercase text-[10px] tracking-widest font-bold px-2 py-1">
              {profile.organizations?.name || 'Individual Practice'}
            </Badge>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative">
          <AnimatePresence mode="wait">
            <VerificationGate>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </VerificationGate>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

function NavItem({ item, isActive }: { item: any, isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={`group flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
        isActive
          ? 'bg-primary text-white shadow-lg shadow-primary/25'
          : 'text-slate-400 hover:text-white hover:bg-slate-800'
      }`}
    >
      <item.icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400'}`} />
      <span className="flex-1">{item.label}</span>
      {isActive && (
        <motion.div layoutId="activeNav" className="h-1.5 w-1.5 rounded-full bg-white" />
      )}
      {!isActive && (
        <ChevronRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-slate-600" />
      )}
    </Link>
  )
}
