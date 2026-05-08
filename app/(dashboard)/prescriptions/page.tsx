'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Calendar, Pill, Plus, QrCode, Search, User, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

export default function PrescriptionsPage() {
  const supabase = createClient()
  const { user, profile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    prescriptions: false,
    patients: false,
    doctors: false
  })
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    medication: '',
    dosage: '',
    frequency: '',
    duration: '',
    quantity: '',
    diagnosis: '',
    notes: '',
  })

  const names = useMemo(() => {
    const map = new Map<string, string>()
    ;[...patients, ...doctors].forEach((person) => map.set(person.id, `${person.first_name} ${person.last_name}`))
    return map
  }, [patients, doctors])

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    
    setLoadingStates({
      prescriptions: true,
      patients: true,
      doctors: true
    })
    
    let query = supabase.from('prescriptions').select('*').order('created_at', { ascending: false })
    if (profile?.role === 'patient') query = query.eq('patient_id', user.id)
    if (profile?.role === 'doctor') query = query.eq('doctor_id', user.id)
    if (profile?.organization_id && ['admin', 'pharmacist'].includes(profile.role)) query = query.eq('organization_id', profile.organization_id)

    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout')), 10000)
    )
    
    try {
      // Load prescriptions with timeout
      try {
        setLoadingStates(prev => ({ ...prev, prescriptions: true }))
        const prescriptionsResult = await Promise.race([query, timeoutPromise]) as any
        if (prescriptionsResult.error) throw prescriptionsResult.error
        setPrescriptions(prescriptionsResult.data || [])
      } catch (err) {
        console.error('Failed to load prescriptions:', err)
        toast({ title: 'Warning', description: 'Could not load prescriptions', variant: 'destructive' })
      } finally {
        setLoadingStates(prev => ({ ...prev, prescriptions: false }))
      }
      
      // Load patients and doctors in parallel with individual timeout
      try {
        setLoadingStates(prev => ({ ...prev, patients: true }))
        const patientsPromise = supabase
          .from('profiles')
          .select('id, first_name, last_name, role')
          .eq('role', 'patient')
          .order('last_name')
        
        const patientResult = await Promise.race([patientsPromise, timeoutPromise]) as any
        if (patientResult.error) throw patientResult.error
        setPatients(patientResult.data || [])
      } catch (err) {
        console.error('Failed to load patients:', err)
        toast({ title: 'Warning', description: 'Could not load patients', variant: 'destructive' })
      } finally {
        setLoadingStates(prev => ({ ...prev, patients: false }))
      }
      
      try {
        setLoadingStates(prev => ({ ...prev, doctors: true }))
        const doctorsPromise = supabase
          .from('profiles')
          .select('id, first_name, last_name, role')
          .eq('role', 'doctor')
          .order('last_name')
        
        const doctorResult = await Promise.race([doctorsPromise, timeoutPromise]) as any
        if (doctorResult.error) throw doctorResult.error
        setDoctors(doctorResult.data || [])
      } catch (err) {
        console.error('Failed to load doctors:', err)
        toast({ title: 'Warning', description: 'Could not load doctors', variant: 'destructive' })
      } finally {
        setLoadingStates(prev => ({ ...prev, doctors: false }))
      }
      
    } catch (err) {
      console.error('Load data error:', err)
      toast({ title: 'Could not load prescriptions', description: 'Some data could not be loaded', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user?.id, profile?.role, profile?.organization_id])

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const meds = (rx.medications || []).map((med: any) => `${med.name} ${med.dosage}`).join(' ')
    return `${names.get(rx.patient_id) || ''} ${names.get(rx.doctor_id) || ''} ${meds} ${rx.diagnosis || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const createPrescription = async () => {
    if (!form.patient_id || !form.medication || !form.dosage || !form.frequency) {
      toast({ title: 'Missing prescription details', description: 'Patient, medication, dosage, and frequency are required.', variant: 'destructive' })
      return
    }

    const validUntil = new Date()
    validUntil.setDate(validUntil.getDate() + 30)

    const { error } = await supabase.from('prescriptions').insert({
      patient_id: form.patient_id,
      doctor_id: form.doctor_id || (profile?.role === 'doctor' ? user?.id : null),
      organization_id: profile?.organization_id,
      medications: [{
        name: form.medication,
        dosage: form.dosage,
        frequency: form.frequency,
        duration: form.duration,
        quantity: form.quantity,
        instructions: form.notes,
      }],
      diagnosis: form.diagnosis,
      notes: form.notes,
      status: 'active',
      qr_code: `RX-${crypto.randomUUID()}`,
      valid_until: validUntil.toISOString().slice(0, 10),
    })

    if (error) {
      toast({ title: 'Prescription failed', description: error.message, variant: 'destructive' })
      return
    }

    toast({ title: 'Prescription created', description: 'The prescription was saved to Supabase.' })
    setOpen(false)
    await loadData()
  }

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('prescriptions')
      .update({ status, dispensed_at: status === 'dispensed' ? new Date().toISOString() : null })
      .eq('id', id)
    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
      return
    }
    await loadData()
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="text-sm text-muted-foreground">Prescriptions - {prescriptions.length} total prescriptions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />New Prescription</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Create Prescription</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <Select value={form.patient_id} onValueChange={(value) => setForm({ ...form, patient_id: value })}>
                  <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>{patients.map((patient) => <SelectItem key={patient.id} value={patient.id}>{patient.first_name} {patient.last_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Select value={form.doctor_id} onValueChange={(value) => setForm({ ...form, doctor_id: value })}>
                  <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                  <SelectContent>{doctors.map((doctor) => <SelectItem key={doctor.id} value={doctor.id}>{doctor.first_name} {doctor.last_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Medication</Label><Input value={form.medication} onChange={(event) => setForm({ ...form, medication: event.target.value })} /></div>
                <div className="space-y-2"><Label>Dosage</Label><Input value={form.dosage} onChange={(event) => setForm({ ...form, dosage: event.target.value })} /></div>
                <div className="space-y-2"><Label>Frequency</Label><Input value={form.frequency} onChange={(event) => setForm({ ...form, frequency: event.target.value })} /></div>
                <div className="space-y-2"><Label>Quantity</Label><Input value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Duration</Label><Input value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} /></div>
              <div className="space-y-2"><Label>Diagnosis</Label><Input value={form.diagnosis} onChange={(event) => setForm({ ...form, diagnosis: event.target.value })} /></div>
              <div className="space-y-2"><Label>Instructions</Label><textarea className="min-h-[80px] w-full rounded-md border p-2" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></div>
              <Button className="w-full" onClick={createPrescription}>Create Prescription</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex max-w-sm items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search prescriptions..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      </div>

      <div className="grid gap-4">
        {loading && <p className="text-muted-foreground">Loading prescriptions...</p>}
        {!loading && filteredPrescriptions.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No prescriptions found.</CardContent></Card>}
        {filteredPrescriptions.map((rx) => {
          const medication = rx.medications?.[0] || {}
          return (
            <Card key={rx.id}>
              <CardContent className="p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-emerald-100 p-3"><Pill className="h-5 w-5 text-emerald-700" /></div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{medication.name || 'Medication'} {medication.dosage || ''}</h3>
                        <Badge variant={rx.status === 'active' ? 'default' : 'outline'}>{rx.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground"><User className="mr-1 inline h-3 w-3" />{names.get(rx.patient_id) || 'Patient'} · {names.get(rx.doctor_id) || 'Doctor'}</p>
                      <p className="text-sm text-muted-foreground"><Calendar className="mr-1 inline h-3 w-3" />Issued {new Date(rx.created_at).toLocaleDateString()} · Valid until {rx.valid_until || 'not set'}</p>
                      <p className="text-sm">{medication.frequency} {medication.duration && `· ${medication.duration}`} {medication.quantity && `· ${medication.quantity}`}</p>
                      {rx.qr_code && <p className="text-xs text-muted-foreground"><QrCode className="mr-1 inline h-3 w-3" />{rx.qr_code}</p>}
                    </div>
                  </div>
                  {rx.status !== 'dispensed' && <Button size="sm" onClick={() => updateStatus(rx.id, 'dispensed')}>Mark Dispensed</Button>}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
