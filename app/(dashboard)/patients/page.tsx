'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'
import { toast } from '@/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Search, User, Plus, Phone, FileText, Calendar, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'
import { ErrorFallback } from '@/components/error-fallback'

type PatientRow = any

export default function PatientsPage() {
  const router = useRouter()
  const supabase = createClient()
  const { profile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingStates, setLoadingStates] = useState({
    patients: false
  })
  const [error, setError] = useState<Error | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  })

  const loadPatients = async () => {
    setLoadingStates({ ...loadingStates, patients: true })
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database request timeout')), 30000)
    )
    
    try {
      let query = supabase
        .from('profiles')
        .select('*, patients(*)')
        .eq('role', 'patient')
        .order('last_name')

      if (profile?.organization_id && profile.role !== 'superadmin') {
        query = query.eq('organization_id', profile.organization_id)
      }

      const result = await Promise.race([query, timeoutPromise]) as any
      if (result.error) throw result.error

      setPatients(result.data || [])
      setError(null)
    } catch (err) {
      console.error('Failed to load patients:', err)
      if (!(err as Error).message.includes('timeout')) {
        toast({ title: 'Could not load patients', description: (err as Error).message, variant: 'destructive' })
      }
      setError(err as Error)
    } finally {
      setLoadingStates({ ...loadingStates, patients: false })
      setLoading(false)
    }
  }

  const deletePatient = async (id: string) => {
    if (!confirm('Are you sure you want to delete this patient? This will remove their profile and medical records.')) return

    const { error } = await supabase.from('profiles').delete().eq('id', id)
    
    if (error) {
      toast({ title: 'Deletion failed', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Patient deleted' })
      loadPatients()
    }
  }

  useEffect(() => {
    loadPatients()
  }, [profile?.organization_id, profile?.role])

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const patientData = patient.patients?.[0]
      const haystack = `${patient.first_name} ${patient.last_name} ${patient.phone || ''} ${patientData?.medical_record_number || ''}`.toLowerCase()
      return haystack.includes(searchTerm.toLowerCase())
    })
  }, [patients, searchTerm])

  const createPatient = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      toast({ title: 'Missing patient details', description: 'Name, email, and password are required.', variant: 'destructive' })
      return
    }

    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        role: 'patient',
        organizationId: profile?.organization_id,
      }),
    })

    const payload = await response.json()
    if (!response.ok) {
      toast({ title: 'Patient creation failed', description: payload.error || 'Unable to create patient.', variant: 'destructive' })
      return
    }

    toast({ title: 'Patient added', description: 'The patient account and medical record row were created.' })
    setOpen(false)
    setForm({ firstName: '', lastName: '', email: '', phone: '', password: '' })
    await loadPatients()
  }

  const renderPatients = (rows: PatientRow[]) => (
    <div className="grid gap-4">
      {rows.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No patients found.</CardContent></Card>}
      {rows.map((patient) => {
        const patientData = patient.patients?.[0]
        return (
          <Card key={patient.id} className="group hover:border-primary/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="rounded-full bg-sky-100 p-3"><User className="h-5 w-5 text-sky-700" /></div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{patient.first_name} {patient.last_name}</h3>
                      <Badge variant={patient.onboarding_completed ? 'default' : 'outline'}>{patient.onboarding_completed ? 'active' : 'onboarding'}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{patient.phone || 'No phone'}</span>
                      <span className="flex items-center gap-1"><FileText className="h-3 w-3" />{patientData?.medical_record_number || 'No MRN'}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Created {new Date(patient.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(patientData?.chronic_conditions || []).map((condition: string) => (
                        <Badge key={condition} variant="secondary">{condition}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => router.push(`/medical-records?patient_id=${patient.id}`)}>View Records</Button>
                  <Button size="sm" onClick={() => router.push(`/appointments?patient_id=${patient.id}`)}>Book Appointment</Button>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => deletePatient(patient.id)}>Delete</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )

  const activePatients = filteredPatients.filter((patient) => patient.onboarding_completed || patient.is_verified)
  const onboardingPatients = filteredPatients.filter((patient) => !patient.onboarding_completed && !patient.is_verified)

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="text-sm text-muted-foreground">Patient Management - {activePatients.length} active patients</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Add Patient</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add New Patient</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name</Label><Input value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} /></div>
                <div className="space-y-2"><Label>Last Name</Label><Input value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
              <div className="space-y-2"><Label>Temporary Password</Label><Input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></div>
              <Button className="w-full" onClick={createPatient}>Add Patient</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex max-w-md items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search patients by name, phone, or MRN..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      </div>

      {error ? (
        <ErrorFallback reset={loadPatients} title="Patient Data Error" description={error.message} />
      ) : loading ? (
        <div className="py-12 text-center text-muted-foreground">Loading patients...</div>
      ) : (
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Patients ({filteredPatients.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({activePatients.length})</TabsTrigger>
            <TabsTrigger value="onboarding">Onboarding ({onboardingPatients.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="all">{renderPatients(filteredPatients)}</TabsContent>
          <TabsContent value="active">{renderPatients(activePatients)}</TabsContent>
          <TabsContent value="onboarding">{renderPatients(onboardingPatients)}</TabsContent>
        </Tabs>
      )}
    </div>
  )
}
