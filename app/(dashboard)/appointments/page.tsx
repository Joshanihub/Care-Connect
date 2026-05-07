'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/hooks/use-toast'
import { Calendar, Clock, User, Video, Phone, MapPin, Search, Plus, CheckCircle, XCircle } from 'lucide-react'

export default function AppointmentsPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const appointments = [
    { id: 1, patient: 'John Smith', doctor: 'Dr. Sarah Johnson', date: '2026-05-08', time: '10:00 AM', type: 'In-person', status: 'upcoming', department: 'General Practice' },
    { id: 2, patient: 'Emily Johnson', doctor: 'Dr. Michael Chen', date: '2026-05-08', time: '11:30 AM', type: 'Telemedicine', status: 'upcoming', department: 'Pediatrics' },
    { id: 3, patient: 'Robert Davis', doctor: 'Dr. Emily Davis', date: '2026-05-07', time: '9:00 AM', type: 'In-person', status: 'completed', department: 'Cardiology' },
    { id: 4, patient: 'Lisa Wilson', doctor: 'Dr. James Wilson', date: '2026-05-07', time: '2:00 PM', type: 'Phone', status: 'cancelled', department: 'Emergency' },
    { id: 5, patient: 'Michael Brown', doctor: 'Dr. Sarah Johnson', date: '2026-05-09', time: '3:00 PM', type: 'Telemedicine', status: 'upcoming', department: 'General Practice' },
  ]

  const filteredAppointments = appointments.filter(apt => 
    apt.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.doctor.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const upcomingAppointments = filteredAppointments.filter(apt => apt.status === 'upcoming')
  const completedAppointments = filteredAppointments.filter(apt => apt.status === 'completed')
  const cancelledAppointments = filteredAppointments.filter(apt => apt.status === 'cancelled')

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Appointments</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Book New Appointment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient Name</Label>
                <Input placeholder="Enter patient name" />
              </div>
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dr-johnson">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="dr-chen">Dr. Michael Chen</SelectItem>
                    <SelectItem value="dr-davis">Dr. Emily Davis</SelectItem>
                    <SelectItem value="dr-wilson">Dr. James Wilson</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input type="time" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in-person">In-person</SelectItem>
                    <SelectItem value="telemedicine">Telemedicine</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reason for Visit</Label>
                <Input placeholder="Brief description" />
              </div>
              <Button className="w-full" onClick={() => toast({ title: 'Appointment Booked', description: 'New appointment scheduled successfully.' })}>Confirm Booking</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search appointments..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcomingAppointments.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedAppointments.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled ({cancelledAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{appointment.patient}</h3>
                      <p className="text-sm text-muted-foreground">{appointment.doctor}</p>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> {appointment.date}</span>
                        <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {appointment.time}</span>
                        <span className="flex items-center">
                          {appointment.type === 'Telemedicine' ? <Video className="h-3 w-3 mr-1" /> : 
                           appointment.type === 'Phone' ? <Phone className="h-3 w-3 mr-1" /> : <MapPin className="h-3 w-3 mr-1" />}
                          {appointment.type}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reschedule', description: 'Opening rescheduling dialog...' })}>Reschedule</Button>
                    <Button size="sm" variant="destructive" onClick={() => toast({ title: 'Cancelled', description: 'Appointment has been cancelled.' })}>Cancel</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-100 p-3 rounded-full">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{appointment.patient}</h3>
                      <p className="text-sm text-muted-foreground">{appointment.doctor}</p>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> {appointment.date}</span>
                        <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {appointment.time}</span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Visit Notes', description: 'Loading clinical notes...' })}>View Notes</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="cancelled" className="space-y-4">
          {cancelledAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-red-100 p-3 rounded-full">
                      <XCircle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{appointment.patient}</h3>
                      <p className="text-sm text-muted-foreground">{appointment.doctor}</p>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> {appointment.date}</span>
                        <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {appointment.time}</span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => toast({ title: 'Rebooked', description: 'Appointment rescheduled successfully.' })}>Rebook</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
