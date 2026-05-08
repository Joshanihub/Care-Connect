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
import { Search, User, Plus, Phone, Mail, Stethoscope, Shield, FlaskConical, Activity, Loader2 } from 'lucide-react'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ErrorFallback } from '@/components/error-fallback'

export default function StaffPage() {
  const router = useRouter()
  const supabase = createClient()
  const { profile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [staff, setStaff] = useState<any[]>([])
  const [loadingStates, setLoadingStates] = useState({
    staff: false
  })
  const [error, setError] = useState<Error | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'doctor'
  })

  const loadStaff = async () => {
    setLoadingStates({ ...loadingStates, staff: true })
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database request timeout')), 30000)
    )
    
    try {
      let query = supabase
        .from('profiles')
        .select('*, doctors(*)')
        .neq('role', 'patient')
        .order('last_name')

      if (profile?.organization_id && profile.role !== 'superadmin') {
        query = query.eq('organization_id', profile.organization_id)
      }

      const result = await Promise.race([query, timeoutPromise]) as any
      if (result.error) throw result.error

      setStaff(result.data || [])
      setError(null)
    } catch (err) {
      console.error('Failed to load staff:', err)
      if (!(err as Error).message.includes('timeout')) {
        toast({ title: 'Could not load staff', description: (err as Error).message, variant: 'destructive' })
      }
      setError(err as Error)
    } finally {
      setLoadingStates({ ...loadingStates, staff: false })
    }
  }

  useEffect(() => {
    loadStaff()
  }, [profile?.organization_id, profile?.role])

  const filteredStaff = useMemo(() => {
    return staff.filter((person) => {
      const haystack = `${person.first_name} ${person.last_name} ${person.role} ${person.phone || ''}`.toLowerCase()
      return haystack.includes(searchTerm.toLowerCase())
    })
  }, [staff, searchTerm])

  const createStaff = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      toast({ title: 'Missing details', description: 'Name, email, and password are required.', variant: 'destructive' })
      return
    }

    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        organizationId: profile?.organization_id,
      }),
    })

    const payload = await response.json()
    if (!response.ok) {
      toast({ title: 'Staff creation failed', description: payload.error || 'Unable to create staff member.', variant: 'destructive' })
      return
    }

    toast({ title: 'Staff member added', description: 'The account and profile were created.' })
    setOpen(false)
    setForm({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'doctor' })
    await loadStaff()
  }

  const deleteStaff = async (id: string) => {
    if (id === profile?.id) {
      toast({ title: 'Operation forbidden', description: 'You cannot delete your own account.', variant: 'destructive' })
      return
    }
    if (!confirm('Are you sure you want to delete this staff member?')) return

    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (error) {
      toast({ title: 'Deletion failed', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Staff member deleted' })
      loadStaff()
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'doctor': return <Stethoscope className="h-5 w-5 text-blue-600" />
      case 'nurse': return <Activity className="h-5 w-5 text-green-600" />
      case 'admin': return <Shield className="h-5 w-5 text-red-600" />
      case 'lab_technician': return <FlaskConical className="h-5 w-5 text-purple-600" />
      default: return <User className="h-5 w-5 text-gray-600" />
    }
  }

  const renderStaff = (rows: any[]) => (
    <div className="grid gap-4">
      {rows.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No staff members found.</CardContent></Card>}
      {rows.map((person) => (
        <Card key={person.id} className="group hover:border-primary/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 bg-muted`}>
                  {getRoleIcon(person.role)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{person.first_name} {person.last_name}</h3>
                    <Badge variant="secondary" className="capitalize">{person.role.replace('_', ' ')}</Badge>
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{person.phone || 'No phone'}</span>
                    <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{person.email || 'No email'}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => router.push(`/messages?recipient=${person.id}`)}>Message</Button>
                <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => deleteStaff(person.id)}>Delete</Button>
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
          <p className="text-sm text-muted-foreground">Staff Management - {staff.length} team members</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Add Staff Member</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add New Staff Member</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
                <div className="space-y-2"><Label>Last Name</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={form.role} onValueChange={(val: string) => setForm({ ...form, role: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="nurse">Nurse</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="lab_technician">Lab Technician</SelectItem>
                    <SelectItem value="pharmacist">Pharmacist</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Temporary Password</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
              <Button className="w-full" onClick={createStaff}>Add Staff Member</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex max-w-md items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search staff by name or role..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      {error ? (
        <ErrorFallback reset={loadStaff} title="Staff Data Error" description={error.message} />
      ) : loadingStates.staff ? (
        <div className="py-12 text-center text-muted-foreground">Loading staff...</div>
      ) : (
        renderStaff(filteredStaff)
      )}
    </div>
  )
}
