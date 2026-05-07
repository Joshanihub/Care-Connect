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
  Activity, 
  Calendar, 
  Clock, 
  FileText, 
  Heart, 
  Pill, 
  Video, 
  ChevronRight, 
  AlertCircle,
  Zap,
  CheckCircle2,
  TrendingUp
} from 'lucide-react'
import { LoadingFallback, ErrorFallback } from '@/components/error-fallback'

type Appointment = {
  id: string
  doctor_id: string
  appointment_type: string
  scheduled_at: string
  reason_for_visit: string | null
  status: string
  doctors?: { profiles?: { first_name: string | null; last_name: string | null } | null } | null
}

type Prescription = {
  id: string
  medications: Array<{ name?: string; dosage?: string; frequency?: string }>
  status: string
}

type VitalSign = {
  blood_pressure_systolic: number | null
  blood_pressure_diastolic: number | null
  heart_rate: number | null
  weight: number | null
  recorded_at: string
}

export default function PatientDashboard() {
  const router = useRouter()
  const { user } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [recordsCount, setRecordsCount] = useState(0)
  const [vitals, setVitals] = useState<VitalSign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user) return
      setLoading(true)
      setError(null)
      try {
        const now = new Date().toISOString()
        const [appointmentsResult, prescriptionsResult, recordsResult, vitalsResult] = await Promise.all([
          supabase
            .from('appointments')
            .select('id, doctor_id, appointment_type, scheduled_at, reason_for_visit, status, doctors(profiles(first_name,last_name))')
            .eq('patient_id', user.id)
            .gte('scheduled_at', now)
            .order('scheduled_at', { ascending: true })
            .limit(5),
          supabase.from('prescriptions').select('id, medications, status').eq('patient_id', user.id).eq('status', 'active'),
          supabase.from('medical_records').select('id', { count: 'exact', head: true }).eq('patient_id', user.id),
          supabase
            .from('vital_signs')
            .select('blood_pressure_systolic, blood_pressure_diastolic, heart_rate, weight, recorded_at')
            .eq('patient_id', user.id)
            .order('recorded_at', { ascending: false })
            .limit(5),
        ])

        const firstError = appointmentsResult.error ?? prescriptionsResult.error ?? recordsResult.error ?? vitalsResult.error
        if (firstError) throw firstError

        setAppointments((appointmentsResult.data ?? []) as Appointment[])
        setPrescriptions((prescriptionsResult.data ?? []) as Prescription[])
        setRecordsCount(recordsResult.count ?? 0)
        setVitals((vitalsResult.data ?? []) as VitalSign[])
      } catch (err) {
        setError(err as Error)
        toast({ title: 'Connection error', description: 'Failed to sync your medical profile.', variant: 'destructive' })
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [user, supabase])

  const latestVitals = vitals[0]
  const healthScore = latestVitals
    ? Math.max(
        40,
        100 -
          (latestVitals.blood_pressure_systolic && latestVitals.blood_pressure_systolic > 130 ? 10 : 0) -
          (latestVitals.blood_pressure_diastolic && latestVitals.blood_pressure_diastolic > 85 ? 10 : 0) -
          (latestVitals.heart_rate && (latestVitals.heart_rate < 50 || latestVitals.heart_rate > 100) ? 10 : 0),
      )
    : 85 // Default score if no vitals

  if (loading) return <LoadingFallback />
  if (error) return <ErrorFallback error={error} reset={() => window.location.reload()} />

  return (
    <div className="space-y-8 p-6 lg:p-10 animate-in-slide">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Good Morning, Patient</h1>
          <p className="mt-2 text-lg text-muted-foreground">Your health ecosystem is stable and synced.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-full shadow-sm" onClick={() => router.push('/telemedicine')}>
            <Video className="mr-2 h-4 w-4" />
            Join Room
          </Button>
          <Button className="rounded-full shadow-lg shadow-primary/20" onClick={() => router.push('/appointments')}>
            <Calendar className="mr-2 h-4 w-4" />
            Book Now
          </Button>
        </div>
      </div>

      {/* Health Pulse Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <HealthPulseCard 
          title="Health Score" 
          value={`${healthScore}%`} 
          status="Optimal"
          trend="+2%"
          icon={<Heart className="h-5 w-5 text-red-500" />}
        />
        <HealthPulseCard 
          title="Active Vitals" 
          value={latestVitals?.heart_rate ? `${latestVitals.heart_rate} bpm` : '--'} 
          status="Real-time Sync"
          icon={<Activity className="h-5 w-5 text-primary" />}
        />
        <HealthPulseCard 
          title="Next Refill" 
          value="12 Days" 
          status="Lisinopril 10mg"
          icon={<Pill className="h-5 w-5 text-accent" />}
        />
        <HealthPulseCard 
          title="Total Records" 
          value={recordsCount} 
          status="Secure Vault"
          icon={<FileText className="h-5 w-5 text-indigo-500" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Appointments & Actions */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Consultations</CardTitle>
                <CardDescription>Scheduled visits across your care network</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push('/appointments')}>
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="popLayout">
                {appointments.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="mb-4 rounded-full bg-muted p-4">
                      <Calendar className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No upcoming appointments found.</p>
                    <Button variant="link" onClick={() => router.push('/appointments')}>Schedule your first visit</Button>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <AppointmentItem key={appointment.id} appointment={appointment} />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* AI Next Steps */}
          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent">
                <Zap className="h-5 w-5 fill-current" />
                AI Health Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Recommendation 
                title="Complete Intake Form" 
                desc="Your upcoming visit with Dr. Smith requires a pre-screening form." 
                action="Complete Now"
              />
              <Recommendation 
                title="Sync Apple Health" 
                desc="Provide real-time data to your clinical team for better insights." 
                action="Connect"
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Vitals & Medications */}
        <div className="space-y-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Vital Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {!latestVitals ? (
                <p className="text-sm text-muted-foreground">Sync your wearable to see trends.</p>
              ) : (
                <div className="space-y-6">
                  <TrendItem label="Blood Pressure" value={`${latestVitals.blood_pressure_systolic}/${latestVitals.blood_pressure_diastolic}`} trend="Stable" />
                  <TrendItem label="Resting Heart Rate" value={`${latestVitals.heart_rate} bpm`} trend="Optimal" />
                  <TrendItem label="Weight Tracking" value={`${latestVitals.weight} kg`} trend="-0.5 kg" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Medications</CardTitle>
            </CardHeader>
            <CardContent>
              {prescriptions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No active medications.</p>
              ) : (
                <div className="space-y-4">
                  {prescriptions.flatMap(p => p.medications).map((med, i) => (
                    <div key={i} className="flex items-center gap-4 rounded-xl bg-muted/50 p-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background text-accent">
                        <Pill className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{med.name}</p>
                        <p className="text-xs text-muted-foreground">{med.frequency}</p>
                      </div>
                      <CheckCircle2 className="ml-auto h-4 w-4 text-accent opacity-20" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function HealthPulseCard({ title, value, status, icon, trend }: { title: string; value: string | number; status: string; icon: ReactNode; trend?: string }) {
  return (
    <Card className="glass-card transition-all hover:scale-[1.02] hover:shadow-2xl">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-background/50 p-2 shadow-sm">{icon}</div>
          {trend && (
            <div className="flex items-center gap-1 text-xs font-bold text-accent">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </div>
          )}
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

function AppointmentItem({ appointment }: { appointment: Appointment }) {
  const profile = appointment.doctors?.profiles
  const doctorName = profile ? `Dr. ${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim() : 'Assigned Physician'
  
  return (
    <div className="group flex items-center justify-between rounded-2xl border bg-background/50 p-4 transition-all hover:border-primary/50 hover:bg-background">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Video className="h-6 w-6" />
        </div>
        <div>
          <p className="font-bold">{doctorName}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            {new Date(appointment.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span className="capitalize">{appointment.appointment_type.replace('-', ' ')}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold">{new Date(appointment.scheduled_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
        <Button variant="ghost" size="sm" className="mt-1 h-7 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
          Manage
        </Button>
      </div>
    </div>
  )
}

function Recommendation({ title, desc, action }: { title: string; desc: string; action: string }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-background/60 p-4 shadow-sm">
      <div>
        <p className="font-bold text-sm">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
      </div>
      <Button variant="link" className="mt-3 h-auto p-0 text-accent justify-start text-xs font-bold uppercase tracking-widest">
        {action} →
      </Button>
    </div>
  )
}

function TrendItem({ label, value, trend }: { label: string; value: string; trend: string }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
      <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
        {trend}
      </div>
    </div>
  )
}

