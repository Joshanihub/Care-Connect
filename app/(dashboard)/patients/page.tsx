'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRouter } from 'next/navigation'
import { toast } from '@/hooks/use-toast'
import { Search, Plus, User, Phone, Mail, Calendar, FileText, Activity } from 'lucide-react'
import { Label } from '@/components/ui/label'

export default function PatientsPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')

  const patients = [
    { id: 1, name: 'John Smith', email: 'john.smith@email.com', phone: '+1 (555) 123-4567', age: 45, lastVisit: '2026-05-07', status: 'active', conditions: ['Hypertension', 'Diabetes Type 2'] },
    { id: 2, name: 'Emily Johnson', email: 'emily.j@email.com', phone: '+1 (555) 234-5678', age: 32, lastVisit: '2026-05-05', status: 'active', conditions: ['Asthma'] },
    { id: 3, name: 'Robert Davis', email: 'robert.davis@email.com', phone: '+1 (555) 345-6789', age: 58, lastVisit: '2026-04-28', status: 'active', conditions: ['High Cholesterol', 'Heart Disease'] },
    { id: 4, name: 'Lisa Wilson', email: 'lisa.w@email.com', phone: '+1 (555) 456-7890', age: 29, lastVisit: '2026-04-20', status: 'inactive', conditions: ['Anxiety'] },
    { id: 5, name: 'Michael Brown', email: 'm.brown@email.com', phone: '+1 (555) 567-8901', age: 41, lastVisit: '2026-04-15', status: 'active', conditions: ['Diabetes Type 2'] },
    { id: 6, name: 'Sarah Miller', email: 'sarah.m@email.com', phone: '+1 (555) 678-9012', age: 35, lastVisit: '2026-05-01', status: 'active', conditions: ['Migraine'] },
  ]

  const filteredPatients = patients.filter(patient => 
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm)
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Patient Management</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input placeholder="First name" />
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <Input placeholder="Last name" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="Email address" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="Phone number" />
              </div>
              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>Medical Conditions</Label>
                <Input placeholder="Known conditions (comma separated)" />
              </div>
              <Button className="w-full" onClick={() => toast({ title: 'Patient Added', description: 'New patient registered successfully.' })}>Add Patient</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search patients by name, email, or phone..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Patients ({patients.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({patients.filter(p => p.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="inactive">Inactive ({patients.filter(p => p.status === 'inactive').length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4">
            {filteredPatients.map((patient) => (
              <Card key={patient.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-full">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{patient.name}</h3>
                          <span className={`text-xs px-2 py-1 rounded ${
                            patient.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {patient.status}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center"><Mail className="h-3 w-3 mr-1" /> {patient.email}</span>
                          <span className="flex items-center"><Phone className="h-3 w-3 mr-1" /> {patient.phone}</span>
                        </div>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> Age: {patient.age}</span>
                          <span className="flex items-center"><FileText className="h-3 w-3 mr-1" /> Last visit: {patient.lastVisit}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {patient.conditions.map((condition, i) => (
                            <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {condition}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => router.push('/medical-records')}>View Records</Button>
                      <Button size="sm" onClick={() => router.push('/appointments')}>Book Appointment</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          {filteredPatients.filter(p => p.status === 'active').map((patient) => (
            <Card key={patient.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{patient.name}</h3>
                      <p className="text-sm text-muted-foreground">{patient.email}</p>
                      <p className="text-sm text-muted-foreground">Last visit: {patient.lastVisit}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => router.push('/medical-records')}>View Records</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="inactive" className="space-y-4">
          {filteredPatients.filter(p => p.status === 'inactive').map((patient) => (
            <Card key={patient.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-gray-100 p-3 rounded-full">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{patient.name}</h3>
                      <p className="text-sm text-muted-foreground">{patient.email}</p>
                      <p className="text-sm text-muted-foreground">Last visit: {patient.lastVisit}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reactivated', description: 'Patient account has been reactivated.' })}>Reactivate</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
