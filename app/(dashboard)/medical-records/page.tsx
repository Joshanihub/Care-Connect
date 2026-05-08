'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Calendar, FileText, FlaskConical, Pill, Plus, Search, Stethoscope, User, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

const recordTypes = ['consultation', 'lab_result', 'imaging', 'prescription', 'vaccination', 'surgery', 'referral'] as const

export default function MedicalRecordsPage() {
  const supabase = createClient()
  const { user, profile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [records, setRecords] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    records: false,
    patients: false,
    doctors: false
  })
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    record_type: 'consultation',
    title: '',
    diagnosis: '',
    findings: '',
    description: '',
  })

  const names = useMemo(() => {
    const map = new Map<string, string>()
    ;[...patients, ...doctors].forEach((person) => map.set(person.id, `${person.first_name} ${person.last_name}`))
    return map
  }, [patients, doctors])

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    
    // Set loading states
    setLoadingStates({
      records: true,
      patients: true,
      doctors: true
    })
    
    let query = supabase.from('medical_records').select('*').order('created_at', { ascending: false })
    if (profile?.role === 'patient') query = query.eq('patient_id', user.id)
    if (profile?.role === 'doctor') query = query.eq('doctor_id', user.id)
    if (profile?.organization_id && ['admin', 'nurse'].includes(profile.role)) query = query.eq('organization_id', profile.organization_id)

    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout')), 10000)
    )
    
    try {
      // Load records with timeout
      try {
        setLoadingStates(prev => ({ ...prev, records: true }))
        const recordsResult = await Promise.race([query, timeoutPromise]) as any
        if (recordsResult.error) throw recordsResult.error
        setRecords(recordsResult.data || [])
      } catch (err) {
        console.error('Failed to load records:', err)
        toast({ title: 'Warning', description: 'Could not load medical records', variant: 'destructive' })
      } finally {
        setLoadingStates(prev => ({ ...prev, records: false }))
      }
      
      // Load patients with timeout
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
      
      // Load doctors with timeout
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
      toast({ title: 'Could not load records', description: 'Some data could not be loaded', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user?.id, profile?.role, profile?.organization_id])

  const filteredRecords = records.filter((record) => {
    const patient = names.get(record.patient_id) || ''
    const doctor = names.get(record.doctor_id) || ''
    return `${patient} ${doctor} ${record.title} ${record.diagnosis?.join(' ') || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const createRecord = async () => {
    if (!form.patient_id || !form.title) {
      toast({ title: 'Missing record details', description: 'Patient and title are required.', variant: 'destructive' })
      return
    }

    const { error } = await supabase.from('medical_records').insert({
      patient_id: form.patient_id,
      doctor_id: form.doctor_id || (profile?.role === 'doctor' ? user?.id : null),
      organization_id: profile?.organization_id,
      record_type: form.record_type,
      title: form.title,
      description: form.description,
      findings: form.findings,
      diagnosis: form.diagnosis ? form.diagnosis.split(',').map((item) => item.trim()).filter(Boolean) : [],
    })

    if (error) {
      toast({ title: 'Record save failed', description: error.message, variant: 'destructive' })
      return
    }

    toast({ title: 'Record saved', description: 'Medical record was saved to Supabase.' })
    setOpen(false)
    await loadData()
  }

  const iconFor = (type: string) => {
    if (type === 'lab_result') return <FlaskConical className="h-5 w-5 text-emerald-700" />
    if (type === 'prescription') return <Pill className="h-5 w-5 text-violet-700" />
    if (type === 'consultation') return <Stethoscope className="h-5 w-5 text-sky-700" />
    return <FileText className="h-5 w-5 text-slate-700" />
  }

  const renderRecords = (rows: any[]) => (
    <div className="space-y-4">
      {rows.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No medical records found.</CardContent></Card>}
      {rows.map((record) => (
        <Card key={record.id}>
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-slate-100 p-3">{iconFor(record.record_type)}</div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{record.title}</h3>
                  <Badge variant="outline">{record.record_type.replace('_', ' ')}</Badge>
                  {record.is_confidential && <Badge variant="destructive">confidential</Badge>}
                </div>
                <p className="text-sm text-muted-foreground"><User className="mr-1 inline h-3 w-3" />{names.get(record.patient_id) || 'Patient'} · {names.get(record.doctor_id) || 'No doctor'}</p>
                <p className="text-sm text-muted-foreground"><Calendar className="mr-1 inline h-3 w-3" />{new Date(record.created_at).toLocaleDateString()}</p>
                {record.diagnosis?.length > 0 && <p className="text-sm font-medium">{record.diagnosis.join(', ')}</p>}
                {record.findings && <p className="text-sm text-muted-foreground">{record.findings}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="text-sm text-muted-foreground">Medical Records - {records.length} total records</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Add Record</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Medical Record</DialogTitle></DialogHeader>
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
              <div className="space-y-2">
                <Label>Record Type</Label>
                <Select value={form.record_type} onValueChange={(value) => setForm({ ...form, record_type: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{recordTypes.map((type) => <SelectItem key={type} value={type}>{type.replace('_', ' ')}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></div>
              <div className="space-y-2"><Label>Diagnosis</Label><Input value={form.diagnosis} onChange={(event) => setForm({ ...form, diagnosis: event.target.value })} placeholder="Comma separated" /></div>
              <div className="space-y-2"><Label>Findings</Label><textarea className="min-h-[90px] w-full rounded-md border p-2" value={form.findings} onChange={(event) => setForm({ ...form, findings: event.target.value })} /></div>
              <Button className="w-full" onClick={createRecord}>Save Record</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex max-w-md items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search records..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="consultations">Consultations</TabsTrigger>
          <TabsTrigger value="labs">Lab Results</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
        </TabsList>
        <TabsContent value="all">{loading ? 'Loading records...' : renderRecords(filteredRecords)}</TabsContent>
        <TabsContent value="consultations">{renderRecords(filteredRecords.filter((record) => record.record_type === 'consultation'))}</TabsContent>
        <TabsContent value="labs">{renderRecords(filteredRecords.filter((record) => record.record_type === 'lab_result'))}</TabsContent>
        <TabsContent value="prescriptions">{renderRecords(filteredRecords.filter((record) => record.record_type === 'prescription'))}</TabsContent>
      </Tabs>
    </div>
  )
}
