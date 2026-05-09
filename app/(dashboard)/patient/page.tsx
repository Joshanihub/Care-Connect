'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { cn, getTimeBasedGreeting, getUserDisplayName, getUserInitials } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { PatientGuard } from '@/components/auth/auth-guard'
import { toast } from '@/hooks/use-toast'
import { safeDbOperation, handleApiError } from '@/lib/utils/retry'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton, CardSkeleton, StatsCardSkeleton, ListSkeleton } from '@/components/ui/skeleton'
import { 
  Activity, 
  AlertCircle, 
  Bell, 
  Brain, 
  Calendar, 
  ChevronRight, 
  Heart, 
  Pill, 
  Video, 
  Zap,
  CheckCircle2,
  TrendingUp,
  Loader2,
  FileText,
  Clock
} from 'lucide-react'
import { ErrorFallback } from '@/components/error-fallback'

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
  valid_until?: string
  created_at?: string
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
  const { profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [recordsCount, setRecordsCount] = useState(0)
  const [vitals, setVitals] = useState<VitalSign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [loadingStates, setLoadingStates] = useState({
    appointments: false,
    prescriptions: false,
    records: false,
    vitals: false
  })
  const [nextRefill, setNextRefill] = useState<{ days: number; medication: string } | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'checking' | 'disconnected'>('checking')

  useEffect(() => {
    const loadDashboard = async () => {
      if (!profile) return
      setLoading(true)
      setError(null)
      
      // First, test database connectivity
      setConnectionStatus('checking')
      try {
        const { data: testResult, error: testError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', profile.id)
          .limit(1)
          
        if (testError) {
          console.error('Database connectivity test failed:', testError)
          setConnectionStatus('disconnected')
          setError(new Error('Database connection failed - please check your internet connection'))
          setLoading(false)
          return
        }
        
        if (!testResult || testResult.length === 0) {
          console.error('Profile not found in database')
          setConnectionStatus('disconnected')
          setError(new Error('Profile not found - please contact support'))
          setLoading(false)
          return
        }
        
        setConnectionStatus('connected')
      } catch (testErr) {
        console.error('Database connection test failed:', testErr)
        setConnectionStatus('disconnected')
        setError(new Error('Unable to connect to database - please try again'))
        setLoading(false)
        return
      }
      
      // Set loading states
      setLoadingStates({
        appointments: true,
        prescriptions: true,
        records: true,
        vitals: true
      })
      
      try {
        const now = new Date().toISOString()
        
        // Timeout promise - much longer timeout with better error handling
        const timeoutMs = retryCount > 0 ? 45000 : 60000 // 60s initial, 45s on retries
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Database connection timeout - please check your connection')), timeoutMs)
        )
        
        // Load appointments with timeout
        setLoadingStates(prev => ({ ...prev, appointments: true }))
        const appointmentsResult = await safeDbOperation(
          () => Promise.race([
            supabase
              .from('appointments')
              .select('id, doctor_id, appointment_type, scheduled_at, reason_for_visit, status, doctors(profiles(first_name,last_name))')
              .eq('patient_id', profile.id)
              .gte('scheduled_at', now)
              .order('scheduled_at', { ascending: true })
              .limit(5),
            timeoutPromise
          ]) as Promise<any>,
          'Loading appointments'
        )
        if (appointmentsResult.data) {
          setAppointments(appointmentsResult.data.data || [])
        }
        setLoadingStates(prev => ({ ...prev, appointments: false }))
        
        // Load prescriptions with timeout
        setLoadingStates(prev => ({ ...prev, prescriptions: true }))
        const prescriptionsResult = await safeDbOperation(
          () => Promise.race([
            supabase
              .from('prescriptions')
              .select('id, medications, status, valid_until, created_at')
              .eq('patient_id', profile.id)
              .eq('status', 'active'),
            timeoutPromise
          ]) as Promise<any>,
          'Loading prescriptions'
        )
        if (prescriptionsResult.data) {
          const prescriptionData = (prescriptionsResult.data.data ?? []) as Prescription[]
          setPrescriptions(prescriptionData)
          
          // Calculate next refill from real prescription data
          if (prescriptionData.length > 0) {
            const now = new Date()
            const nextRefillData = prescriptionData
              .map(p => {
                const baseDate = p.valid_until ? new Date(p.valid_until) : (p.created_at ? new Date(p.created_at) : now)
                const validUntil = new Date(baseDate)
                validUntil.setDate(validUntil.getDate() + 30) // Assume 30-day supply
                const daysUntil = Math.ceil((validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                const medication = p.medications?.[0]?.name || 'Medication'
                return { days: daysUntil, medication }
              })
              .filter(r => r.days > 0)
              .sort((a, b) => a.days - b.days)[0]
            
            setNextRefill(nextRefillData || null)
          }
        }
        setLoadingStates(prev => ({ ...prev, prescriptions: false }))
        
        // Load records count with timeout
        setLoadingStates(prev => ({ ...prev, records: true }))
        const recordsResult = await safeDbOperation(
          () => Promise.race([
            supabase
              .from('medical_records')
              .select('id', { count: 'exact', head: true })
              .eq('patient_id', profile.id),
            timeoutPromise
          ]) as Promise<any>,
          'Loading medical records'
        )
        if (recordsResult.data) {
          setRecordsCount(recordsResult.data.count || 0)
        }
        setLoadingStates(prev => ({ ...prev, records: false }))
        
        // Load vitals with timeout
        setLoadingStates(prev => ({ ...prev, vitals: true }))
        const vitalsResult = await safeDbOperation(
          () => Promise.race([
            supabase
              .from('vital_signs')
              .select('blood_pressure_systolic, blood_pressure_diastolic, heart_rate, weight, recorded_at')
              .eq('patient_id', profile.id)
              .order('recorded_at', { ascending: false })
              .limit(5),
            timeoutPromise
          ]) as Promise<any>,
          'Loading vital signs'
        )
        if (vitalsResult.data) {
          setVitals(vitalsResult.data || [])
        }
        setLoadingStates(prev => ({ ...prev, vitals: false }))
        
      } catch (err) {
        console.error('Dashboard loading error:', err)
        const error = err as Error
        
        // If it's a timeout error and we haven't retried too many times, retry
        if (error.message.includes('timeout') && retryCount < 2) {
          console.log(`Retrying dashboard load (attempt ${retryCount + 1})`)
          setRetryCount(prev => prev + 1)
          setTimeout(() => loadDashboard(), 2000) // Retry after 2 seconds
          return
        }
        
        setError(error)
        if (!error.message.includes('timeout')) {
          toast({ title: 'Connection error', description: 'Failed to sync your medical profile.', variant: 'destructive' })
        }
      } finally {
        setLoading(false)
        setRetryCount(0) // Reset retry count on completion
      }
    }
    loadDashboard()
  }, [profile, supabase])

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

  if (error && loading) return <ErrorFallback error={error} reset={() => window.location.reload()} />
  if (loading) return <OptimizedLoadingFallback loadingStates={loadingStates} />

  return (
    <PatientGuard>
      <div className="space-y-8 p-6 lg:p-10 animate-in-slide">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">
            {getTimeBasedGreeting()}, {getUserDisplayName(profile)}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your health ecosystem is {connectionStatus === 'connected' ? 'stable and synced' : connectionStatus === 'checking' ? 'connecting...' : 'disconnected'}.
          </p>
          {connectionStatus === 'disconnected' && (
            <div className="mt-2 flex items-center gap-2 text-sm text-orange-600">
              <AlertCircle className="h-4 w-4" />
              <span>Database connection issues detected</span>
            </div>
          )}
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
          status={healthScore >= 90 ? 'Excellent' : healthScore >= 70 ? 'Good' : healthScore >= 50 ? 'Fair' : 'Needs Attention'}
          trend={latestVitals ? 'Based on vitals' : 'No data'}
          icon={<Heart className="h-5 w-5 text-red-500" />}
        />
        <HealthPulseCard 
          title="Active Vitals" 
          value={latestVitals?.heart_rate ? `${latestVitals.heart_rate} bpm` : '--'} 
          status={latestVitals ? 'Real-time Sync' : 'No data'}
          icon={<Activity className="h-5 w-5 text-primary" />}
        />
        <HealthPulseCard 
          title="Next Refill" 
          value={nextRefill ? `${nextRefill.days} Days` : '--'} 
          status={nextRefill ? nextRefill.medication : 'No prescriptions'}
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
                {loadingStates.appointments ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 bg-muted rounded-full animate-pulse"></div>
                          <div>
                            <div className="h-4 w-24 bg-muted rounded-lg animate-pulse mb-1"></div>
                            <div className="h-3 w-32 bg-muted rounded-lg animate-pulse"></div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="h-4 w-16 bg-muted rounded-lg animate-pulse mb-1"></div>
                          <div className="h-6 w-16 bg-muted rounded-lg animate-pulse"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : appointments.length === 0 ? (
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
              {appointments.length > 0 ? (
                <Recommendation 
                  title="Complete Intake Form" 
                  desc={`Your upcoming visit with ${appointments[0].doctors?.profiles ? `Dr. ${appointments[0].doctors.profiles.first_name} ${appointments[0].doctors.profiles.last_name}` : 'your doctor'} requires a pre-screening form.`} 
                  action="Complete Now"
                />
              ) : (
                <Recommendation 
                  title="Schedule Check-up" 
                  desc="Regular check-ups help maintain your health and catch issues early." 
                  action="Book Now"
                />
              )}
              {vitals.length === 0 ? (
                <Recommendation 
                  title="Record Vital Signs" 
                  desc="Track your blood pressure, heart rate, and other health metrics." 
                  action="Add Vitals"
                />
              ) : (
                <Recommendation 
                  title="Sync Health Data" 
                  desc="Provide real-time data to your clinical team for better insights." 
                  action="Connect"
                />
              )}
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
              {loadingStates.vitals ? (
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div>
                        <div className="h-3 w-20 bg-muted rounded-lg animate-pulse mb-1"></div>
                        <div className="h-4 w-16 bg-muted rounded-lg animate-pulse"></div>
                      </div>
                      <div className="h-6 w-16 bg-muted rounded-lg animate-pulse"></div>
                    </div>
                  ))}
                </div>
              ) : !latestVitals ? (
                <p className="text-sm text-muted-foreground">No vital signs recorded yet.</p>
              ) : (
                <div className="space-y-6">
                  <TrendItem 
                    label="Blood Pressure" 
                    value={`${latestVitals.blood_pressure_systolic || '--'}/${latestVitals.blood_pressure_diastolic || '--'}`} 
                    trend={latestVitals.blood_pressure_systolic && latestVitals.blood_pressure_systolic > 130 ? 'Elevated' : 'Normal'} 
                  />
                  <TrendItem 
                    label="Resting Heart Rate" 
                    value={latestVitals.heart_rate ? `${latestVitals.heart_rate} bpm` : '--'} 
                    trend={latestVitals.heart_rate && (latestVitals.heart_rate < 50 || latestVitals.heart_rate > 100) ? 'Irregular' : 'Optimal'} 
                  />
                  <TrendItem 
                    label="Weight Tracking" 
                    value={latestVitals.weight ? `${latestVitals.weight} kg` : '--'} 
                    trend="Last recorded" 
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Medications</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStates.prescriptions ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      <div className="h-10 w-10 bg-muted rounded-lg animate-pulse"></div>
                      <div>
                        <div className="h-4 w-20 bg-muted rounded-lg animate-pulse mb-1"></div>
                        <div className="h-3 w-16 bg-muted rounded-lg animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : prescriptions.length === 0 ? (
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
    </PatientGuard>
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

function OptimizedLoadingFallback({ loadingStates }: { loadingStates: { appointments: boolean; prescriptions: boolean; records: boolean; vitals: boolean } }) {
  const isLoading = Object.values(loadingStates).some(state => state)
  
  return (
    <div className="space-y-8 p-6 lg:p-10">
      {/* Welcome Header Skeleton */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Skeleton className="h-12 w-64 mb-2" />
          <Skeleton className="h-6 w-48 mb-1" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>

      {/* Health Pulse Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>

      {/* Main Content Skeleton */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-48" />
              </div>
              <Skeleton className="h-8 w-20" />
            </CardHeader>
            <CardContent>
              <ListSkeleton items={3} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          <Card className="glass-card">
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <Skeleton className="h-3 w-20 mb-1" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <ListSkeleton items={2} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Loading Status */}
      <div className="fixed bottom-4 right-4 bg-background border rounded-lg p-3 shadow-lg">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">
            {isLoading ? 'Syncing Clinical Data...' : 'Almost done...'}
          </span>
        </div>
        <div className="mt-2 space-y-1">
          {loadingStates.appointments && <div className="text-xs text-muted-foreground">• Loading appointments...</div>}
          {loadingStates.prescriptions && <div className="text-xs text-muted-foreground">• Loading prescriptions...</div>}
          {loadingStates.records && <div className="text-xs text-muted-foreground">• Loading medical records...</div>}
          {loadingStates.vitals && <div className="text-xs text-muted-foreground">• Loading vital signs...</div>}
        </div>
      </div>
    </div>
  )
}

