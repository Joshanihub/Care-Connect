'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  FileText, 
  Users, 
  Heart, 
  Stethoscope, 
  Video, 
  VideoOff, 
  CheckCircle2, 
  Monitor, 
  PhoneOff, 
  ScreenShare, 
  User, 
  ChevronRight, 
  Play, 
  MessageSquare,
  TrendingUp,
  Star,
  Activity
} from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'
import { LoadingFallback, ErrorFallback } from '@/components/error-fallback'
import { ClinicalDecisionSupport } from '@/components/medical/clinical-decision-support'

type Appointment = {
  id: string
  patient_id: string
  reason_for_visit: string | null
  status: string
  scheduled_at: string
  payment_amount: number | null
  appointment_type: string
  patients?: { profiles?: { first_name: string | null; last_name: string | null; avatar_url: string | null } | null } | null
}

type DoctorStats = {
  avg_rating: number | null
  total_reviews: number | null
  total_patients: number | null
}

export default function DoctorDashboard() {
  const router = useRouter()
  const { user, profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [stats, setStats] = useState<DoctorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadDashboard = async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const start = new Date()
      start.setHours(0, 0, 0, 0)
      const end = new Date(start)
      end.setDate(end.getDate() + 1)

      const [appointmentsResult, doctorResult] = await Promise.all([
        supabase
          .from('appointments')
          .select('id, patient_id, reason_for_visit, status, scheduled_at, payment_amount, appointment_type, patients(profiles(first_name,last_name,avatar_url))')
          .eq('doctor_id', user.id)
          .gte('scheduled_at', start.toISOString())
          .lt('scheduled_at', end.toISOString())
          .order('scheduled_at', { ascending: true }),
        supabase.from('doctors').select('avg_rating, total_reviews, total_patients').eq('id', user.id).maybeSingle(),
      ])

      const firstError = appointmentsResult.error ?? doctorResult.error
      if (firstError) throw firstError

      setAppointments((appointmentsResult.data ?? []) as Appointment[])
      setStats((doctorResult.data ?? null) as DoctorStats | null)
    } catch (err) {
      setError(err as Error)
      toast({ title: 'Clinical sync failed', description: 'Could not load your daily schedule.', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [user])

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('appointments').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
    } else {
      setAppointments((items) => items.map((item) => (item.id === id ? { ...item, status } : item)))
      toast({ title: 'Status updated', description: `Patient is now ${status.replace('_', ' ')}.` })
    }
  }

  const completed = appointments.filter((appointment) => appointment.status === 'completed').length
  const revenue = appointments.reduce((total, appointment) => total + Number(appointment.payment_amount ?? 0), 0)
  const queue = appointments.filter((appointment) => ['confirmed', 'checked_in', 'in_progress'].includes(appointment.status))

  if (loading) return <LoadingFallback />
  if (error) return <ErrorFallback error={error} reset={() => loadDashboard()} />

  return (
    <div className="space-y-8 p-6 lg:p-10 animate-in-slide">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">{getTimeBasedGreeting()}, Dr. {getUserDisplayName(profile)}</h1>
          <p className="mt-2 text-lg text-muted-foreground">You have {queue.length} patients in your active queue today.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-full shadow-sm" onClick={() => router.push('/appointments')}>
            <Calendar className="mr-2 h-4 w-4" />
            Full Schedule
          </Button>
          <Button className="rounded-full shadow-lg shadow-primary/20" onClick={() => router.push('/telemedicine')}>
            <Play className="mr-2 h-4 w-4" />
            Launch Virtual Clinic
          </Button>
        </div>
      </div>

      {/* Doctor Metrics */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <MetricCard 
          title="Today's Caseload" 
          value={appointments.length} 
          status={`${completed} Completed`}
          icon={<Stethoscope className="h-5 w-5 text-primary" />}
        />
        <MetricCard 
          title="Active Patients" 
          value={stats?.total_patients ?? 0} 
          status="Growth +12%"
          trend="+5"
          icon={<Users className="h-5 w-5 text-accent" />}
        />
        <MetricCard 
          title="Patient Rating" 
          value={(stats?.avg_rating ?? 0).toFixed(1)} 
          status={`${stats?.total_reviews ?? 0} Reviews`}
          icon={<Star className="h-5 w-5 text-yellow-500 fill-current" />}
        />
        <MetricCard 
          title="Estimated Revenue" 
          value={`$${revenue}`} 
          status="Daily Earnings"
          icon={<DollarSign className="h-5 w-5 text-green-500" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Active Queue */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Active Patient Queue</CardTitle>
                <CardDescription>Real-time status of patients currently in the clinic</CardDescription>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
                </span>
                LIVE
              </div>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="popLayout">
                {queue.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground/20" />
                    <p className="mt-4 text-muted-foreground">Queue is empty. Great job!</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {queue.map((appointment) => (
                      <QueueItem 
                        key={appointment.id} 
                        appointment={appointment} 
                        onUpdate={(status) => updateStatus(appointment.id, status)} 
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Clinical Schedule */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Remaining Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {appointments.slice(queue.length).map((appointment) => (
                  <ScheduleItem key={appointment.id} appointment={appointment} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Clinical Support */}
          <Card className="glass-card border-primary/20 shadow-xl shadow-primary/5">
            <CardContent className="p-6">
              <ClinicalDecisionSupport />
            </CardContent>
          </Card>
        </div>

        {/* Messaging & Quick Tools */}
        <div className="space-y-8">
          <Card className="border-primary/10 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Patient Communications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Secure messages are synced with clinical context. Review history before consultations.
              </p>
              <Button variant="link" className="mt-4 h-auto p-0 text-primary font-bold" onClick={() => router.push('/messages')}>
                Open Secure Inbox →
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <QuickTool icon={<Users className="text-blue-500" />} label="Patients" href="/patients" />
            <QuickTool icon={<FileText className="text-orange-500" />} label="EHR Notes" href="/medical-records" />
            <QuickTool icon={<Activity className="text-green-500" />} label="Labs" href="/lab-orders" />
            <QuickTool icon={<TrendingUp className="text-purple-500" />} label="Stats" href="/analytics" />
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, status, icon, trend }: { title: string; value: string | number; status: string; icon: ReactNode; trend?: string }) {
  return (
    <Card className="glass-card border-none shadow-lg transition-transform hover:scale-[1.02]">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-background/50 p-2 shadow-sm">{icon}</div>
          {trend && <span className="text-xs font-bold text-accent">{trend}</span>}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-1 text-3xl font-extrabold tracking-tight">{value}</h3>
          <p className="mt-1 text-xs font-medium text-accent uppercase tracking-wider">{status}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function QueueItem({ appointment, onUpdate }: { appointment: Appointment; onUpdate: (status: string) => void }) {
  const profile = appointment.patients?.profiles
  const patientName = profile ? `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim() : 'Anonymous Patient'
  const inProgress = appointment.status === 'in_progress'

  return (
    <div className={`group flex items-center justify-between rounded-2xl border p-4 transition-all ${inProgress ? 'border-primary/50 bg-primary/5 ring-1 ring-primary/20' : 'bg-background/50 hover:border-muted-foreground/30'}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${inProgress ? 'border-primary animate-pulse' : 'border-muted'}`}>
          <Users className="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <p className="font-bold">{patientName}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className={`h-2 w-2 rounded-full ${inProgress ? 'bg-green-500' : 'bg-yellow-500'}`} />
            <span className="capitalize">{appointment.status.replace('_', ' ')}</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span>{appointment.appointment_type.replace('-', ' ')}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-xs font-bold uppercase text-muted-foreground tracking-tighter">Scheduled</p>
          <p className="text-sm font-bold">{new Date(appointment.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        {inProgress ? (
          <Button size="sm" className="rounded-full px-6" onClick={() => onUpdate('completed')}>Complete</Button>
        ) : (
          <Button size="sm" variant="outline" className="rounded-full px-6" onClick={() => onUpdate('in_progress')}>Start Visit</Button>
        )}
      </div>
    </div>
  )
}

function ScheduleItem({ appointment }: { appointment: Appointment }) {
  const profile = appointment.patients?.profiles
  const patientName = profile ? `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim() : 'Patient'
  
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted/30 p-3 hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <div>
          <p className="text-sm font-bold">{patientName}</p>
          <p className="text-xs text-muted-foreground">{appointment.reason_for_visit ?? 'Regular Follow-up'}</p>
        </div>
      </div>
      <p className="text-xs font-bold">{new Date(appointment.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
    </div>
  )
}

function QuickTool({ icon, label, href }: { icon: ReactNode; label: string; href: string }) {
  const router = useRouter()
  return (
    <div 
      onClick={() => router.push(href)}
      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl bg-background border p-4 shadow-sm transition-all hover:border-primary/50 hover:shadow-md active:scale-95"
    >
      <div className="mb-2 text-2xl">{icon}</div>
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
  )
}

