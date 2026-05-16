'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { ProtectedLayout } from '@/components/auth/protected-layout'
import { supabase } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'
import { Activity, AlertCircle, Calendar, DollarSign, TrendingUp, Users, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

type Profile = { id: string; role: string; first_name: string | null; last_name: string | null; is_verified: boolean | null }
type Appointment = { id: string; status: string; priority: string | null; scheduled_at: string; reason_for_visit: string | null }
type Payment = { amount: number | null; status: string | null; created_at: string }

function StatCard({ title, icon, value, note }: { title: string; icon: ReactNode; value: ReactNode; note?: ReactNode }) {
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

export default function AdminDashboard() {
  const router = useRouter()
  const { profile } = useAuth()
  const [supabaseClient, setSupabaseClient] = useState<any>(null)
  const [staff, setStaff] = useState<Profile[]>([])
  const [patients, setPatients] = useState<Profile[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    profiles: false,
    appointments: false,
    payments: false
  })

  useEffect(() => {
    const initializeSupabase = async () => {
      const client = await supabase()
      setSupabaseClient(client)
    }
    initializeSupabase()
  }, [])

  useEffect(() => {
    const loadDashboard = async () => {
      if (!profile?.organization_id || !supabaseClient) return
      setLoading(true)
      
      // Set loading states
      setLoadingStates({
        profiles: true,
        appointments: true,
        payments: true
      })
      
      const start = new Date()
      start.setHours(0, 0, 0, 0)
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      
      // Timeout promise
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 10000)
      )
      
      try {
        // Load profiles with timeout
        try {
          setLoadingStates(prev => ({ ...prev, profiles: true }))
          const profilesPromise = supabaseClient
            .from('profiles')
            .select('id, role, first_name, last_name, is_verified')
            .eq('organization_id', profile.organization_id)
          
          const profilesResult = await Promise.race([profilesPromise, timeoutPromise]) as any
          if (profilesResult.error) throw profilesResult.error
          
          const profiles = (profilesResult.data ?? []) as Profile[]
          setStaff(profiles.filter((item) => item.role !== 'patient'))
          setPatients(profiles.filter((item) => item.role === 'patient'))
        } catch (err) {
          console.error('Failed to load profiles:', err)
          toast({ title: 'Warning', description: 'Could not load staff/patients', variant: 'destructive' })
        } finally {
          setLoadingStates(prev => ({ ...prev, profiles: false }))
        }
        
        // Load appointments with timeout
        try {
          setLoadingStates(prev => ({ ...prev, appointments: true }))
          const appointmentsPromise = supabaseClient
            .from('appointments')
            .select('id, status, priority, scheduled_at, reason_for_visit')
            .eq('organization_id', profile.organization_id)
            .gte('scheduled_at', start.toISOString())
            .lt('scheduled_at', end.toISOString())
            .order('scheduled_at', { ascending: true })
          
          const appointmentsResult = await Promise.race([appointmentsPromise, timeoutPromise]) as any
          if (appointmentsResult.error) throw appointmentsResult.error
          setAppointments((appointmentsResult.data ?? []) as Appointment[])
        } catch (err) {
          console.error('Failed to load appointments:', err)
          toast({ title: 'Warning', description: 'Could not load appointments', variant: 'destructive' })
        } finally {
          setLoadingStates(prev => ({ ...prev, appointments: false }))
        }
        
        // Load payments with timeout
        try {
          setLoadingStates(prev => ({ ...prev, payments: true }))
          const paymentsPromise = supabaseClient
            .from('payments')
            .select('amount, status, created_at')
            .eq('organization_id', profile.organization_id)
          
          const paymentsResult = await Promise.race([paymentsPromise, timeoutPromise]) as any
          if (paymentsResult.error) throw paymentsResult.error
          setPayments((paymentsResult.data ?? []) as Payment[])
        } catch (err) {
          console.error('Failed to load payments:', err)
          toast({ title: 'Warning', description: 'Could not load payments', variant: 'destructive' })
        } finally {
          setLoadingStates(prev => ({ ...prev, payments: false }))
        }
        
      } catch (err) {
        console.error('Dashboard loading error:', err)
        toast({ title: 'Admin dashboard unavailable', description: 'Some data could not be loaded', variant: 'destructive' })
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [profile, supabaseClient])

  const completed = appointments.filter((appointment) => appointment.status === 'completed').length
  const monthlyRevenue = payments.reduce((total, payment) => total + Number(payment.amount ?? 0), 0)
  const alerts = appointments.filter((appointment) => appointment.priority === 'urgent' || appointment.priority === 'emergency')

  return (
    <ProtectedLayout requiredRole={['admin', 'superadmin']}>
      <div className="space-y-6 p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
            <p className="text-sm text-muted-foreground">Welcome to your administrative dashboard</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push('/analytics')}>Analytics</Button>
            <Button onClick={() => router.push('/staff')}>Manage Staff</Button>
          </div>
        </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard 
          title="Total Patients" 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
          value={loadingStates.profiles ? <Loader2 className="h-4 w-4 animate-spin" /> : patients.length} 
        />
        <StatCard 
          title="Active Staff" 
          icon={<Activity className="h-4 w-4 text-muted-foreground" />} 
          value={loadingStates.profiles ? <Loader2 className="h-4 w-4 animate-spin" /> : staff.length} 
        />
        <StatCard 
          title="Today's Appointments" 
          icon={<Calendar className="h-4 w-4 text-muted-foreground" />} 
          value={loadingStates.appointments ? <Loader2 className="h-4 w-4 animate-spin" /> : appointments.length} 
          note={!loadingStates.appointments && `${completed} completed`} 
        />
        <StatCard 
          title="Recorded Revenue" 
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} 
          value={loadingStates.payments ? <Loader2 className="h-4 w-4 animate-spin" /> : `$${monthlyRevenue.toFixed(2)}`} 
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-500" />
            Active Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No urgent or emergency appointments are active today.</div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex flex-col justify-between gap-3 rounded-lg bg-orange-50 p-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-medium text-orange-800 capitalize">{alert.priority} appointment</p>
                    <p className="text-sm text-orange-700">{alert.reason_for_visit ?? 'No reason recorded'} at {new Date(alert.scheduled_at).toLocaleTimeString()}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => router.push('/appointments')}>View Queue</Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Operational Mix</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No appointment data for today.</div>
            ) : (
              <div className="space-y-4">
                {['confirmed', 'checked_in', 'in_progress', 'completed', 'cancelled'].map((status) => {
                  const count = appointments.filter((appointment) => appointment.status === status).length
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-3 w-3 rounded-full bg-blue-500" />
                        <span className="capitalize">{status.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm">{count} appointments</span>
                        <TrendingUp className="h-4 w-4 text-slate-500" />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Staff Status</CardTitle>
          </CardHeader>
          <CardContent>
            {staff.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No staff profiles have been added to this organization.</div>
            ) : (
              <div className="space-y-4">
                {staff.slice(0, 6).map((person) => (
                  <div key={person.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{`${person.first_name ?? ''} ${person.last_name ?? ''}`.trim() || 'Staff member'}</p>
                      <p className="text-sm capitalize text-muted-foreground">{person.role.replace('_', ' ')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${person.is_verified ? 'bg-green-500' : 'bg-yellow-500'}`} />
                      <span className="text-sm">{person.is_verified ? 'Verified' : 'Pending'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <p className="text-sm text-muted-foreground">Loading activity...</p>}
          {!loading && appointments.length === 0 && payments.length === 0 && (
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No appointment or payment activity is stored yet.</div>
          )}
          <div className="space-y-3">
            {[...appointments.slice(0, 4), ...payments.slice(0, 2)].map((item, index) => (
              <div key={`${'id' in item ? item.id : item.created_at}-${index}`} className="flex items-center gap-3 rounded p-2 hover:bg-gray-50">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{'status' in item && 'scheduled_at' in item ? `Appointment ${item.status}` : `Payment ${item.status ?? 'recorded'}`}</p>
                  <p className="text-xs text-muted-foreground">
                    {'scheduled_at' in item ? new Date(item.scheduled_at).toLocaleString() : new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      </div>
    </ProtectedLayout>
  )
}
