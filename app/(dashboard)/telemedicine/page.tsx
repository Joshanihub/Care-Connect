'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'
import { Calendar, Clock, Mic, MicOff, Monitor, PhoneOff, ScreenShare, User, Video, VideoOff } from 'lucide-react'
import { AdvancedVideoConsultation } from '@/components/telemedicine/advanced-video-consultation'
import { TelemedicineDashboard } from '@/components/telemedicine/telemedicine-dashboard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type TelemedicineAppointment = {
  id: string
  patient_id: string
  doctor_id: string
  organization_id: string
  reason_for_visit: string | null
  scheduled_at: string
  status: string
  video_room_url: string | null
  patients?: { profiles?: { first_name: string | null; last_name: string | null } | null } | null
  doctors?: { profiles?: { first_name: string | null; last_name: string | null } | null } | null
}

export default function TelemedicinePage() {
  const { user, profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [micOn, setMicOn] = useState(true)
  const [videoOn, setVideoOn] = useState(true)
  const [screenSharing, setScreenSharing] = useState(false)
  const [appointments, setAppointments] = useState<TelemedicineAppointment[]>([])
  const [loading, setLoading] = useState(true)
  const [creatingRoomId, setCreatingRoomId] = useState<string | null>(null)

  const loadAppointments = async () => {
    if (!user) return
    setLoading(true)
    let query = supabase
      .from('appointments')
      .select('id, patient_id, doctor_id, organization_id, reason_for_visit, scheduled_at, status, video_room_url, patients(profiles(first_name,last_name)), doctors(profiles(first_name,last_name))')
      .eq('appointment_type', 'telemedicine')
      .order('scheduled_at', { ascending: true })

    if (profile?.role === 'patient') query = query.eq('patient_id', user.id)
    else if (profile?.role === 'doctor') query = query.eq('doctor_id', user.id)
    else if (profile?.organization_id) query = query.eq('organization_id', profile.organization_id)

    const { data, error } = await query
    if (error) {
      toast({ title: 'Telemedicine unavailable', description: error.message, variant: 'destructive' })
    } else {
      setAppointments((data ?? []) as TelemedicineAppointment[])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAppointments()
  }, [user, profile?.role, profile?.organization_id])

  const createRoom = async (appointment: TelemedicineAppointment) => {
    setCreatingRoomId(appointment.id)
    const response = await fetch('/api/telemedicine/create-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appointmentId: appointment.id,
        doctorId: appointment.doctor_id,
        patientId: appointment.patient_id,
      }),
    })
    const result = await response.json()
    if (!response.ok) {
      toast({ title: 'Video room unavailable', description: result.error ?? 'Daily.co room creation failed.', variant: 'destructive' })
    } else {
      await loadAppointments()
      window.open(result.room.url, '_blank', 'noopener,noreferrer')
    }
    setCreatingRoomId(null)
  }

  const upcoming = appointments.filter((appointment) => appointment.status !== 'completed' && appointment.status !== 'cancelled')
  const recent = appointments.filter((appointment) => appointment.status === 'completed' || appointment.status === 'cancelled')

  return (
    <div className="space-y-6 p-6">
      <Tabs defaultValue="consultations" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h1 className="text-3xl font-bold">Telemedicine</h1>
          <TabsList>
            <TabsTrigger value="consultations">Consultations</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          </TabsList>
        </div>

      <Card className="bg-gray-900 text-white">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Video Consultation Room</h2>
              <p className="text-gray-400">Rooms are created through Daily.co from telemedicine appointments.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span className="text-sm">Ready</span>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex aspect-video items-center justify-center rounded-lg bg-gray-800">
              <div className="text-center">
                <Monitor className="mx-auto mb-2 h-12 w-12 text-gray-400" />
                <p className="text-gray-400">Your Camera</p>
                <p className="text-xs text-gray-500">Local controls only</p>
              </div>
            </div>
            <div className="flex aspect-video items-center justify-center rounded-lg bg-gray-800">
              <div className="text-center">
                <User className="mx-auto mb-2 h-12 w-12 text-gray-400" />
                <p className="text-gray-400">Patient View</p>
                <p className="text-xs text-gray-500">Join a Daily room from the appointment list</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <Button variant="outline" size="icon" className="rounded-full border-gray-600 bg-gray-700" onClick={() => setMicOn(!micOn)}>
              {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="icon" className="rounded-full border-gray-600 bg-gray-700" onClick={() => setVideoOn(!videoOn)}>
              {videoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="icon" className="rounded-full border-gray-600 bg-gray-700" onClick={() => setScreenSharing(!screenSharing)}>
              <ScreenShare className={`h-5 w-5 ${screenSharing ? 'text-blue-300' : ''}`} />
            </Button>
            <Button variant="destructive" size="icon" className="rounded-full">
              <PhoneOff className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Video Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <p className="text-sm text-muted-foreground">Loading telemedicine appointments...</p>}
          {!loading && upcoming.length === 0 && <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No upcoming telemedicine appointments are stored.</div>}
          <div className="space-y-4">
            {upcoming.map((appointment) => (
              <ConsultationRow
                key={appointment.id}
                appointment={appointment}
                action={
                  appointment.video_room_url ? (
                    <Button size="sm" onClick={() => window.open(appointment.video_room_url!, '_blank', 'noopener,noreferrer')}>Join Now</Button>
                  ) : (
                    <Button size="sm" variant="outline" disabled={creatingRoomId === appointment.id} onClick={() => createRoom(appointment)}>
                      Prepare Room
                    </Button>
                  )
                }
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No completed telemedicine consultations are stored.</div>
          ) : (
            <div className="space-y-4">
              {recent.map((appointment) => <ConsultationRow key={appointment.id} appointment={appointment} action={<span className="text-sm capitalize text-muted-foreground">{appointment.status}</span>} />)}
            </div>
          )}
        </CardContent>
      </Card>

        {/* Consultations Tab */}
        <TabsContent value="consultations">
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button variant="outline" onClick={loadAppointments}>
                <Video className="mr-2 h-4 w-4" />
                Refresh Rooms
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Video Consultations</CardTitle>
              </CardHeader>
              <CardContent>
                {loading && <p className="text-sm text-muted-foreground">Loading telemedicine appointments...</p>}
                {!loading && upcoming.length === 0 && <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No upcoming telemedicine appointments are stored.</div>}
                <div className="space-y-4">
                  {upcoming.map((appointment) => (
                    <ConsultationRow
                      key={appointment.id}
                      appointment={appointment}
                      action={
                        appointment.video_room_url ? (
                          <Button size="sm" onClick={() => window.open(appointment.video_room_url!, '_blank', 'noopener,noreferrer')}>Join Now</Button>
                        ) : (
                          <Button size="sm" variant="outline" disabled={creatingRoomId === appointment.id} onClick={() => createRoom(appointment)}>
                            Prepare Room
                          </Button>
                        )
                      }
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Consultations</CardTitle>
              </CardHeader>
              <CardContent>
                {recent.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No completed telemedicine consultations are stored.</div>
                ) : (
                  <div className="space-y-4">
                    {recent.map((appointment) => <ConsultationRow key={appointment.id} appointment={appointment} action={<span className="text-sm capitalize text-muted-foreground">{appointment.status}</span>} />)}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard">
          <TelemedicineDashboard />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ConsultationRow({ appointment, action }: { appointment: TelemedicineAppointment; action: ReactNode }) {
  const patient = `${appointment.patients?.profiles?.first_name ?? ''} ${appointment.patients?.profiles?.last_name ?? ''}`.trim()
  const doctor = `${appointment.doctors?.profiles?.first_name ?? ''} ${appointment.doctors?.profiles?.last_name ?? ''}`.trim()
  return (
    <div className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <div className="rounded-full bg-blue-100 p-3">
          <Video className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold">{patient || doctor || 'Telemedicine appointment'}</h3>
          <p className="text-sm text-muted-foreground">{appointment.reason_for_visit ?? 'No reason recorded'}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="flex items-center"><Calendar className="mr-1 h-3 w-3" /> {new Date(appointment.scheduled_at).toLocaleDateString()}</span>
            <span className="flex items-center"><Clock className="mr-1 h-3 w-3" /> {new Date(appointment.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>
      {action}
    </div>
  )
}
