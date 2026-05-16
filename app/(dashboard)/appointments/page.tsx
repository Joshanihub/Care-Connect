'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Calendar, Clock, MapPin, Plus, Search, User, Video, XCircle, Loader2 } from 'lucide-react'
import { ErrorFallback } from '@/components/error-fallback'

type Appointment = any
type Person = { id: string; first_name: string; last_name: string; role: string }

const appointmentTypes = ['in-person', 'telemedicine', 'home-visit'] as const

export default function AppointmentsPage() {
  const [supabaseClient, setSupabaseClient] = useState<any>(null)
  const { user, profile } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Person[]>([])
  const [doctors, setDoctors] = useState<Person[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [loadingStates, setLoadingStates] = useState({
    appointments: false,
    patients: false,
    doctors: false
  })
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_type: 'in-person',
    date: '',
    time: '',
    reason_for_visit: '',
  })

  useEffect(() => {
    const initializeSupabase = async () => {
      const client = await supabase()
      setSupabaseClient(client)
    }
    initializeSupabase()
  }, [])

  const names = useMemo(() => {
    const map = new Map<string, string>()
    ;[...patients, ...doctors].forEach((person) => {
      map.set(person.id, `${person.first_name} ${person.last_name}`)
    })
    return map
  }, [patients, doctors])

  const loadData = async () => {
    if (!user || !supabaseClient) return
    setLoading(true)
    setError(null)
    
    // Set loading states
    setLoadingStates({
      appointments: true,
      patients: true,
      doctors: true
    })
    
    let query = supabaseClient.from('appointments').select('*').order('scheduled_at', { ascending: true })
    if (profile?.role === 'patient') query = query.eq('patient_id', user.id)
    if (profile?.role === 'doctor') query = query.eq('doctor_id', user.id)
    if (profile?.organization_id && ['admin', 'nurse', 'pharmacist', 'lab_technician'].includes(profile.role)) {
      query = query.eq('organization_id', profile.organization_id)
    }

    // Timeout promise - optimized for better UX
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database connection timeout')), 10000)
    )
    
    try {
      // Load appointments with timeout
      try {
        setLoadingStates(prev => ({ ...prev, appointments: true }))
        const appointmentsResult = await Promise.race([query, timeoutPromise]) as any
        if (appointmentsResult.error) throw appointmentsResult.error
        setAppointments(appointmentsResult.data || [])
      } catch (err) {
        console.error('Failed to load appointments:', err)
        toast({ title: 'Warning', description: 'Could not load appointments', variant: 'destructive' })
      } finally {
        setLoadingStates(prev => ({ ...prev, appointments: false }))
      }
      
      // Load patients with timeout
      try {
        setLoadingStates(prev => ({ ...prev, patients: true }))
        const patientsPromise = supabaseClient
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
        const doctorsPromise = supabaseClient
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
      
      setError(null)
    } catch (err) {
      console.error('Load data error:', err)
      toast({ title: 'Could not load appointments', description: 'Some data could not be loaded', variant: 'destructive' })
      setError(err as any)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user?.id, profile?.role, profile?.organization_id, supabaseClient])

  const filteredAppointments = appointments.filter((appointment) => {
    const patient = names.get(appointment.patient_id) || ''
    const doctor = names.get(appointment.doctor_id) || ''
    return `${patient} ${doctor} ${appointment.reason_for_visit || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const byStatus = (statuses: string[]) => filteredAppointments.filter((appointment) => statuses.includes(appointment.status))

  const createAppointment = async () => {
    if (!form.patient_id || !form.doctor_id || !form.date || !form.time) {
      toast({ title: 'Missing appointment details', description: 'Select patient, doctor, date, and time.', variant: 'destructive' })
      return
    }

    const scheduledAt = new Date(`${form.date}T${form.time}`).toISOString()
    const { error } = await supabaseClient.from('appointments').insert({
      patient_id: form.patient_id,
      doctor_id: form.doctor_id,
      organization_id: profile?.organization_id,
      appointment_type: form.appointment_type,
      scheduled_at: scheduledAt,
      reason_for_visit: form.reason_for_visit,
      status: 'pending',
      priority: 'normal',
    })

    if (error) {
      toast({ title: 'Booking failed', description: error.message, variant: 'destructive' })
      return
    }

    toast({ title: 'Appointment booked', description: 'The appointment was saved to Supabase.' })
    setOpen(false)
    await loadData()
  }

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabaseClient.from('appointments').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
      return
    }
    toast({ title: 'Status updated', description: `Appointment marked as ${status.replace('_', ' ')}.` })
    await loadData()
  }

  const deleteAppointment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this appointment?')) return
    const { error } = await supabaseClient.from('appointments').delete().eq('id', id)
    if (error) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' })
      return
    }
    toast({ title: 'Appointment deleted' })
    await loadData()
  }

  const renderAppointments = (rows: Appointment[]) => (
    <div className="space-y-4">
      {rows.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">No appointments found.</CardContent>
        </Card>
      )}
      {rows.map((appointment) => {
        const scheduled = new Date(appointment.scheduled_at)
        return (
          <Card key={appointment.id}>
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="rounded-full bg-sky-100 p-3">
                    <User className="h-5 w-5 text-sky-700" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{names.get(appointment.patient_id) || 'Patient'}</h3>
                      <Badge variant="outline">{appointment.status.replace('_', ' ')}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Doctor: {names.get(appointment.doctor_id) || 'Unassigned'}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{scheduled.toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{scheduled.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="flex items-center gap-1">
                        {appointment.appointment_type === 'telemedicine' ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                        {appointment.appointment_type}
                      </span>
                    </div>
                    {appointment.reason_for_visit && <p className="text-sm">{appointment.reason_for_visit}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {appointment.status !== 'completed' && (
                    <Button size="sm" onClick={() => updateStatus(appointment.id, 'completed')}>Complete</Button>
                  )}
                  {!['cancelled', 'completed'].includes(appointment.status) && (
                    <Button size="sm" variant="destructive" onClick={() => updateStatus(appointment.id, appointment.status === 'pending' ? 'cancelled' : 'no_show')}>
                      <XCircle className="mr-1 h-4 w-4" /> Cancel
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => deleteAppointment(appointment.id)}>Delete</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold">Appointments</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Book Appointment</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Book New Appointment</DialogTitle></DialogHeader>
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
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></div>
                <div className="space-y-2"><Label>Time</Label><Input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.appointment_type} onValueChange={(value) => setForm({ ...form, appointment_type: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{appointmentTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Reason</Label><Input value={form.reason_for_visit} onChange={(event) => setForm({ ...form, reason_for_visit: event.target.value })} /></div>
              <Button className="w-full" onClick={createAppointment}>Confirm Booking</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex max-w-sm items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search appointments..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      </div>

      {error ? (
        <ErrorFallback reset={loadData} title="Appointment Data Error" description={error.message} />
      ) : (
        <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({byStatus(['pending', 'confirmed', 'checked_in', 'in_progress']).length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({byStatus(['completed']).length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled ({byStatus(['cancelled', 'no_show']).length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">{loading ? 'Loading appointments...' : renderAppointments(byStatus(['pending', 'confirmed', 'checked_in', 'in_progress']))}</TabsContent>
        <TabsContent value="completed">{renderAppointments(byStatus(['completed']))}</TabsContent>
        <TabsContent value="cancelled">{renderAppointments(byStatus(['cancelled', 'no_show']))}</TabsContent>
        </Tabs>
      )}
    </div>
  )
}
