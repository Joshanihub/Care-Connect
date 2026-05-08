'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { AlertTriangle, CheckCircle, Clock, FileText, FlaskConical, Microscope, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

export default function LabTechnicianDashboard() {
  const supabase = createClient()
  const { profile } = useAuth()
  const [orders, setOrders] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    orders: false,
    patients: false
  })

  const names = useMemo(() => new Map(patients.map((patient) => [patient.id, `${patient.first_name} ${patient.last_name}`])), [patients])

  const loadData = async () => {
    if (!profile?.organization_id) return
    setLoading(true)
    
    // Set loading states
    setLoadingStates({
      orders: true,
      patients: true
    })
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database request timeout')), 30000)
    )
    
    try {
      // Load orders with timeout
      try {
        let query = supabase.from('lab_orders').select('*').order('ordered_at', { ascending: false }).limit(50)
        if (profile.organization_id) query = query.eq('organization_id', profile.organization_id)
        
        const ordersResult = await Promise.race([query, timeoutPromise]) as any
        if (ordersResult.error) throw ordersResult.error
        setOrders(ordersResult.data || [])
      } catch (err) {
        console.error('Failed to load lab orders:', err)
        if (!(err as Error).message.includes('timeout')) {
          toast({ title: 'Warning', description: 'Could not load lab orders', variant: 'destructive' })
        }
      } finally {
        setLoadingStates(prev => ({ ...prev, orders: false }))
      }
      
      // Load patients with timeout
      try {
        const patientsResult = await Promise.race([
          supabase.from('profiles').select('id, first_name, last_name').eq('role', 'patient'),
          timeoutPromise
        ]) as any
        
        if (patientsResult.error) throw patientsResult.error
        setPatients(patientsResult.data || [])
      } catch (err) {
        console.error('Failed to load patients:', err)
        if (!(err as Error).message.includes('timeout')) {
          toast({ title: 'Warning', description: 'Could not load patient data', variant: 'destructive' })
        }
      } finally {
        setLoadingStates(prev => ({ ...prev, patients: false }))
      }
      
    } catch (err) {
      console.error('Lab technician dashboard loading error:', err)
      toast({ title: 'Connection error', description: 'Failed to sync your lab data.', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [profile?.organization_id])

  const updateStatus = async (id: string, status: string) => {
    const payload: any = { status }
    if (status === 'completed') payload.completed_at = new Date().toISOString()
    const { error } = await supabase.from('lab_orders').update(payload).eq('id', id)
    if (error) {
      toast({ title: 'Lab order update failed', description: error.message, variant: 'destructive' })
      return
    }
    toast({ title: 'Lab order updated', description: 'The lab order status was saved to Supabase.' })
    await loadData()
  }

  const pending = orders.filter((order) => ['ordered', 'sample_collected', 'processing'].includes(order.status))
  const completedToday = orders.filter((order) => order.completed_at && new Date(order.completed_at).toDateString() === new Date().toDateString())
  const critical = orders.filter((order) => ['urgent', 'emergency', 'stat', 'critical'].includes(order.priority))

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="text-sm text-muted-foreground">Lab Technician Dashboard - {pending.length} pending tests</p>
        </div>
        <Button variant="outline" onClick={loadData}>Refresh Queue</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Pending Tests</CardTitle><FlaskConical className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{pending.length}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Completed Today</CardTitle><CheckCircle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{completedToday.length}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Critical Priority</CardTitle><AlertTriangle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{critical.length}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Avg. Turnaround</CardTitle><Clock className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">Live</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Lab Order Queue</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.length === 0 && <p className="text-center text-muted-foreground">No lab orders found.</p>}
            {orders.map((order) => (
              <div key={order.id} className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <FlaskConical className="mt-1 h-5 w-5 text-sky-700" />
                  <div>
                    <p className="font-medium">{names.get(order.patient_id) || 'Patient'} · Order #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-muted-foreground">{(order.tests || []).map((test: any) => test.test_type || test.name).filter(Boolean).join(', ') || 'Lab tests'}</p>
                    <p className="text-sm text-muted-foreground">Ordered {new Date(order.ordered_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{order.priority}</Badge>
                  <Badge>{order.status.replace('_', ' ')}</Badge>
                  {order.status === 'ordered' && <Button size="sm" onClick={() => updateStatus(order.id, 'sample_collected')}>Collect Sample</Button>}
                  {order.status === 'sample_collected' && <Button size="sm" onClick={() => updateStatus(order.id, 'processing')}>Process</Button>}
                  {order.status === 'processing' && <Button size="sm" onClick={() => updateStatus(order.id, 'completed')}>Complete</Button>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Microscope className="h-5 w-5" />Equipment Status</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">No equipment table exists in the current schema. Add one before surfacing equipment state.</CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Recent Results</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><p>Completed today: {completedToday.length}</p><p>Total visible orders: {orders.length}</p><p>Critical priority: {critical.length}</p></CardContent></Card>
      </div>
    </div>
  )
}
