'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { AlertTriangle, CheckCircle, Clock, Package, Pill, TrendingUp } from 'lucide-react'

export default function PharmacistDashboard() {
  const supabase = createClient()
  const { profile } = useAuth()
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])

  const names = useMemo(() => new Map(patients.map((patient) => [patient.id, `${patient.first_name} ${patient.last_name}`])), [patients])

  const loadData = async () => {
    let query = supabase.from('prescriptions').select('*').order('created_at', { ascending: false }).limit(50)
    if (profile?.organization_id) query = query.eq('organization_id', profile.organization_id)
    const [{ data: rows, error }, { data: patientRows }] = await Promise.all([
      query,
      supabase.from('profiles').select('id, first_name, last_name').eq('role', 'patient'),
    ])
    if (error) toast({ title: 'Could not load prescriptions', description: error.message, variant: 'destructive' })
    setPrescriptions(rows || [])
    setPatients(patientRows || [])
  }

  useEffect(() => {
    loadData()
  }, [profile?.organization_id])

  const dispense = async (id: string) => {
    const { error } = await supabase.from('prescriptions').update({ status: 'dispensed', dispensed_at: new Date().toISOString() }).eq('id', id)
    if (error) {
      toast({ title: 'Dispense failed', description: error.message, variant: 'destructive' })
      return
    }
    toast({ title: 'Prescription dispensed', description: 'The prescription status was updated in Supabase.' })
    await loadData()
  }

  const pending = prescriptions.filter((prescription) => prescription.status === 'active')
  const dispensedToday = prescriptions.filter((prescription) => prescription.dispensed_at && new Date(prescription.dispensed_at).toDateString() === new Date().toDateString())

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold">Pharmacist Dashboard</h1>
        <Button variant="outline" onClick={loadData}>Refresh Queue</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Pending Prescriptions</CardTitle><Pill className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{pending.length}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Dispensed Today</CardTitle><CheckCircle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{dispensedToday.length}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle><AlertTriangle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">0</div><p className="text-xs text-muted-foreground">Wire inventory table to enable alerts</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Avg. Wait Time</CardTitle><Clock className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">Live</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Prescription Queue</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {prescriptions.length === 0 && <p className="text-center text-muted-foreground">No prescriptions found.</p>}
            {prescriptions.map((prescription) => {
              const medication = prescription.medications?.[0] || {}
              return (
                <div key={prescription.id} className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <Pill className="mt-1 h-5 w-5 text-sky-700" />
                    <div>
                      <p className="font-medium">{names.get(prescription.patient_id) || 'Patient'} · Rx #{prescription.id.slice(0, 8)}</p>
                      <p className="text-sm text-muted-foreground">{medication.name || 'Medication'} {medication.dosage || ''} {medication.quantity ? `· ${medication.quantity}` : ''}</p>
                      <p className="text-sm text-muted-foreground">Issued {new Date(prescription.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={prescription.status === 'active' ? 'default' : 'outline'}>{prescription.status}</Badge>
                    {prescription.status !== 'dispensed' && <Button size="sm" onClick={() => dispense(prescription.id)}>Dispense</Button>}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Inventory Alerts</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">No inventory table exists in the current schema. Add one before surfacing stock reorder actions.</CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" />Dispensing Summary</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><p>Total prescriptions: {prescriptions.length}</p><p>Dispensed today: {dispensedToday.length}</p><p>Pending: {pending.length}</p></CardContent></Card>
      </div>
    </div>
  )
}
