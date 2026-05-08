'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'
import { AlertTriangle, CheckCircle, Clipboard, Clock, Heart, Thermometer, Users, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

type Appointment = {
  id: string
  patient_id: string
  reason_for_visit: string | null
  priority: string | null
  status: string
  scheduled_at: string
  patients?: { profiles?: { first_name: string | null; last_name: string | null } | null } | null
}

type VitalSign = {
  id: string
  patient_id: string
  blood_pressure_systolic: number | null
  blood_pressure_diastolic: number | null
  heart_rate: number | null
  temperature: number | null
  recorded_at: string
  patients?: { profiles?: { first_name: string | null; last_name: string | null } | null } | null
}

export default function NurseDashboard() {
  const router = useRouter()
  const { user, profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [queue, setQueue] = useState<Appointment[]>([])
  const [vitals, setVitals] = useState<VitalSign[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    queue: false,
    vitals: false
  })

  const loadDashboard = async () => {
    if (!profile?.organization_id) return
    setLoading(true)
    
    // Set loading states
    setLoadingStates({
      queue: true,
      vitals: false
    })
    
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setDate(end.getDate() + 1)
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database request timeout')), 30000)
    )
    
    try {
      // Load queue with timeout
      try {
        setLoadingStates(prev => ({ ...prev, queue: true }))
        const queuePromise = supabase
          .from('appointments')
          .select('id, patient_id, reason_for_visit, priority, status, scheduled_at, patients(profiles(first_name,last_name))')
          .eq('organization_id', profile.organization_id)
          .in('status', ['confirmed', 'checked_in', 'in_progress'])
          .gte('scheduled_at', start.toISOString())
          .lt('scheduled_at', end.toISOString())
          .order('scheduled_at', { ascending: true })
        
        const queueResult = await Promise.race([queuePromise, timeoutPromise]) as any
        if (queueResult.error) throw queueResult.error
        setQueue(queueResult.data || [])
      } catch (err) {
        console.error('Failed to load queue:', err)
        if (!(err as Error).message.includes('timeout')) {
          toast({ title: 'Warning', description: 'Could not load patient queue', variant: 'destructive' })
        }
      } finally {
        setLoadingStates(prev => ({ ...prev, queue: false }))
      }
      
      // Load vitals with timeout
      try {
        setLoadingStates(prev => ({ ...prev, vitals: true }))
        const vitalsPromise = supabase
          .from('vital_signs')
          .select('id, patient_id, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature, recorded_at, patients(profiles(first_name,last_name))')
          .eq('organization_id', profile.organization_id)
          .gte('recorded_at', start.toISOString())
          .lt('recorded_at', end.toISOString())
          .order('recorded_at', { ascending: false })
          .limit(10)
        
        const vitalsResult = await Promise.race([vitalsPromise, timeoutPromise]) as any
        if (vitalsResult.error) throw vitalsResult.error
        setVitals(vitalsResult.data || [])
      } catch (err) {
        console.error('Failed to load vitals:', err)
        if (!(err as Error).message.includes('timeout')) {
          toast({ title: 'Warning', description: 'Could not load vital signs', variant: 'destructive' })
        }
      } finally {
        setLoadingStates(prev => ({ ...prev, vitals: false }))
      }
      
    } catch (err) {
      console.error('Nurse dashboard loading error:', err)
      toast({ title: 'Connection error', description: 'Failed to sync your clinical data.', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [profile?.organization_id])

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('appointments').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) {
      toast({ title: 'Queue update failed', description: error.message, variant: 'destructive' })
    } else {
      setQueue((items) => items.map((item) => (item.id === id ? { ...item, status } : item)))
    }
  }

  const recordBasicVitals = async (appointment: Appointment) => {
    if (!user) return
    const { error } = await supabase.from('vital_signs').insert({
      patient_id: appointment.patient_id,
      recorded_by: user.id,
      appointment_id: appointment.id,
      organization_id: profile?.organization_id,
      notes: 'Vitals pending detailed entry',
      recorded_at: new Date().toISOString(),
    })
    if (error) {
      toast({ title: 'Vitals not recorded', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Vitals record created', description: 'Open the patient chart to enter measurements.' })
      loadDashboard()
    }
  }

  const urgentCount = queue.filter((item) => item.priority === 'urgent' || item.priority === 'emergency').length
  const remaining = queue.filter((item) => item.status !== 'in_progress').length

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="text-sm text-muted-foreground">Nurse Dashboard - {queue.length} patients in your queue today</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push('/appointments')}>View Schedule</Button>
          <Button onClick={() => router.push('/medical-records')}>Add Vitals</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard title="Patients Today" icon={<Users className="h-4 w-4 text-muted-foreground" />} value={loadingStates.queue ? <Loader2 className="h-4 w-4 animate-spin" /> : queue.length} note={!loadingStates.queue ? `${remaining} waiting` : undefined} />
        <StatCard title="Vitals Recorded" icon={<Heart className="h-4 w-4 text-muted-foreground" />} value={loadingStates.vitals ? <Loader2 className="h-4 w-4 animate-spin" /> : vitals.length} note="Today" />
        <StatCard title="Pending Tasks" icon={<Clipboard className="h-4 w-4 text-muted-foreground" />} value={loadingStates.queue ? <Loader2 className="h-4 w-4 animate-spin" /> : remaining} note={!loadingStates.queue ? `${urgentCount} urgent` : undefined} />
        <StatCard title="Active Queue" icon={<Clock className="h-4 w-4 text-muted-foreground" />} value={loadingStates.queue ? <Loader2 className="h-4 w-4 animate-spin" /> : queue.filter((item) => item.status === 'in_progress').length} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <p className="text-sm text-muted-foreground">Loading queue...</p>}
          {!loading && queue.length === 0 && <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No checked-in or confirmed patients are queued today.</div>}
          <div className="space-y-4">
            {queue.map((appointment) => {
              const profile = appointment.patients?.profiles
              const patientName = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim() || 'Patient'
              return (
                <div key={appointment.id} className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className={`h-2 w-2 rounded-full ${appointment.priority === 'urgent' || appointment.priority === 'emergency' ? 'bg-red-500' : 'bg-green-500'}`} />
                    <div>
                      <p className="font-medium">{patientName}</p>
                      <p className="text-sm text-muted-foreground">{appointment.reason_for_visit ?? 'No visit reason recorded'}</p>
                      <p className="mt-1 text-xs capitalize text-muted-foreground">{appointment.status.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => recordBasicVitals(appointment)}>Record Vitals</Button>
                    <Button size="sm" onClick={() => updateStatus(appointment.id, 'checked_in')}>Prepare Room</Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-5 w-5" />
              Recent Vital Signs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vitals.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No vital signs recorded today.</div>
            ) : (
              <div className="space-y-4">
                {vitals.map((entry) => {
                  const patientName = `${entry.patients?.profiles?.first_name ?? ''} ${entry.patients?.profiles?.last_name ?? ''}`.trim() || 'Patient'
                  const flagged = (entry.blood_pressure_systolic ?? 0) > 130 || (entry.blood_pressure_diastolic ?? 0) > 85
                  return (
                    <div key={entry.id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                      <div>
                        <p className="font-medium">{patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          BP: {entry.blood_pressure_systolic ?? '--'}/{entry.blood_pressure_diastolic ?? '--'} | HR: {entry.heart_rate ?? '--'} | Temp: {entry.temperature ?? '--'}
                        </p>
                      </div>
                      {flagged ? <AlertTriangle className="h-5 w-5 text-yellow-500" /> : <CheckCircle className="h-5 w-5 text-green-500" />}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clipboard className="h-5 w-5" />
              Tasks & Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {queue.length === 0 ? (
              <p className="text-sm text-muted-foreground">No queue-driven tasks are pending.</p>
            ) : (
              <div className="space-y-4">
                {queue.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                    <div>
                      <p className="font-medium">Prepare patient for consultation</p>
                      <p className="text-sm text-muted-foreground">{new Date(item.scheduled_at).toLocaleTimeString()}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => updateStatus(item.id, 'checked_in')}>Complete</Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ title, icon, value, note }: { title: string; icon: ReactNode; value: string | number | ReactNode; note?: string | undefined }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </CardContent>
    </Card>
  )
}
