'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, MapPin, Video, User, Phone, MessageSquare } from 'lucide-react'
import { format } from 'date-fns'
import { Database } from '@/types/database'
import { useUpdateAppointment, useCancelAppointment } from '@/hooks/use-appointments'

type Appointment = Database['public']['Tables']['appointments']['Row'] & {
  patient?: Database['public']['Tables']['profiles']['Row']
  doctor?: Database['public']['Tables']['profiles']['Row']
}

interface AppointmentListProps {
  appointments: Appointment[]
  userRole?: string
  onAppointmentClick?: (appointment: Appointment) => void
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  checked_in: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
  no_show: 'bg-orange-100 text-orange-800',
  rescheduled: 'bg-indigo-100 text-indigo-800',
}

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  normal: 'bg-blue-100 text-blue-800',
  urgent: 'bg-orange-100 text-orange-800',
  emergency: 'bg-red-100 text-red-800',
}

export function AppointmentList({ appointments, userRole, onAppointmentClick }: AppointmentListProps) {
  const updateAppointment = useUpdateAppointment()
  const cancelAppointment = useCancelAppointment()

  const handleStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      await updateAppointment.mutateAsync({
        id: appointmentId,
        updates: { status: newStatus as any },
      })
    } catch (error) {
      console.error('Failed to update appointment status:', error)
    }
  }

  const handleCancel = async (appointmentId: string) => {
    try {
      await cancelAppointment.mutateAsync(appointmentId)
    } catch (error) {
      console.error('Failed to cancel appointment:', error)
    }
  }

  const getAppointmentTypeIcon = (type: string) => {
    switch (type) {
      case 'telemedicine':
        return <Video className="h-4 w-4" />
      case 'home-visit':
        return <Phone className="h-4 w-4" />
      default:
        return <MapPin className="h-4 w-4" />
    }
  }

  const getActionButtons = (appointment: Appointment) => {
    if (userRole === 'patient') {
      return (
        <>
          {appointment.status === 'pending' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCancel(appointment.id)}
            >
              Cancel
            </Button>
          )}
          {appointment.status === 'confirmed' && (
            <>
              <Button size="sm" variant="outline">
                Reschedule
              </Button>
              <Button
                size="sm"
                onClick={() => handleStatusUpdate(appointment.id, 'checked_in')}
              >
                Check In
              </Button>
            </>
          )}
        </>
      )
    }

    if (userRole === 'doctor') {
      return (
        <>
          {appointment.status === 'confirmed' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate(appointment.id, 'in_progress')}
            >
              Start Consultation
            </Button>
          )}
          {appointment.status === 'in_progress' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate(appointment.id, 'completed')}
            >
              Complete
            </Button>
          )}
        </>
      )
    }

    if (userRole === 'admin' || userRole === 'superadmin') {
      return (
        <>
          <Button size="sm" variant="outline">
            Edit
          </Button>
          {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCancel(appointment.id)}
            >
              Cancel
            </Button>
          )}
        </>
      )
    }

    return null
  }

  if (appointments.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No appointments found</h3>
            <p className="text-muted-foreground">
              {userRole === 'patient' 
                ? 'You have no scheduled appointments.'
                : 'No appointments are scheduled for this period.'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => (
        <Card 
          key={appointment.id} 
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onAppointmentClick?.(appointment)}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  {getAppointmentTypeIcon(appointment.appointment_type)}
                  <div>
                    <h3 className="font-medium">
                      {userRole === 'patient' 
                        ? `Dr. ${appointment.doctor?.first_name} ${appointment.doctor?.last_name}`
                        : `${appointment.patient?.first_name} ${appointment.patient?.last_name}`
                      }
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {appointment.reason_for_visit || 'No reason specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(appointment.scheduled_at), 'MMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {format(new Date(appointment.scheduled_at), 'h:mm a')}
                  </div>
                  <div className="flex items-center gap-1">
                    {appointment.duration_minutes} min
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge className={statusColors[appointment.status as keyof typeof statusColors]}>
                    {appointment.status.replace('_', ' ')}
                  </Badge>
                  <Badge className={priorityColors[appointment.priority as keyof typeof priorityColors]}>
                    {appointment.priority}
                  </Badge>
                  {appointment.appointment_type === 'telemedicine' && (
                    <Badge variant="outline">
                      <Video className="h-3 w-3 mr-1" />
                      Telemedicine
                    </Badge>
                  )}
                </div>

                {appointment.ai_triage_result && typeof appointment.ai_triage_result === 'object' && 'urgency' in appointment.ai_triage_result && (
                  <div className="mt-2 text-sm">
                    <span className="font-medium">AI Assessment: </span>
                    <span className="text-muted-foreground">
                      {(appointment.ai_triage_result as any).urgency} urgency
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-4">
                {getActionButtons(appointment)}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
