'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  Monitor, 
  MonitorOff, 
  MessageSquare,
  Users,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { format } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { Database } from '@/types/database'

interface VideoConsultationProps {
  appointment: Database['public']['Tables']['appointments']['Row'] & {
    patient?: Database['public']['Tables']['profiles']['Row']
    doctor?: Database['public']['Tables']['profiles']['Row']
  }
  isOpen: boolean
  onClose: () => void
}

interface VideoCallState {
  isJoined: boolean
  isLoading: boolean
  error: string | null
  participants: any[]
  isRecording: boolean
  isScreenSharing: boolean
  startTime: Date | null
  duration: number
}

export function VideoConsultation({ appointment, isOpen, onClose }: VideoConsultationProps) {
  const { user, profile } = useAuth()
  const [callState, setCallState] = useState<VideoCallState>({
    isJoined: false,
    isLoading: false,
    error: null,
    participants: [],
    isRecording: false,
    isScreenSharing: false,
    startTime: null,
    duration: 0,
  })
  const [roomInfo, setRoomInfo] = useState<any>(null)
  const videoRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const isDoctor = profile?.role === 'doctor'
  const isPatient = profile?.role === 'patient'

  useEffect(() => {
    if (isOpen && !roomInfo) {
      createVideoRoom()
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (callState.startTime) {
      intervalRef.current = setInterval(() => {
        setCallState(prev => ({
          ...prev,
          duration: Math.floor((Date.now() - prev.startTime!.getTime()) / 1000)
        }))
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [callState.startTime])

  const createVideoRoom = async () => {
    setCallState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch('/api/telemedicine/create-room', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appointmentId: appointment.id,
          doctorId: appointment.doctor_id,
          patientId: appointment.patient_id,
          enableRecording: true,
          enableScreenShare: true,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create video room')
      }

      const data = await response.json()
      setRoomInfo(data.room)
    } catch (error) {
      setCallState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to create video room',
        isLoading: false
      }))
    }
  }

  const joinCall = async () => {
    if (!roomInfo) return

    setCallState(prev => ({ ...prev, isLoading: true }))

    try {
      // Here you would integrate with Daily.co or another video service
      // For now, we'll simulate joining the call
      setTimeout(() => {
        setCallState(prev => ({
          ...prev,
          isJoined: true,
          isLoading: false,
          startTime: new Date(),
          participants: [
            {
              session_id: 'local',
              user_name: `${profile?.role}-${user?.id}`,
              audio: true,
              video: true,
              screen: false,
            }
          ]
        }))
      }, 2000)
    } catch (error) {
      setCallState(prev => ({
        ...prev,
        error: 'Failed to join video call',
        isLoading: false
      }))
    }
  }

  const leaveCall = async () => {
    setCallState(prev => ({
      ...prev,
      isJoined: false,
      participants: [],
      startTime: null,
      duration: 0
    }))
    
    // Update appointment status
    // Note: This would need to be implemented as an API route
    console.log('Updating appointment status to completed')

    onClose()
  }

  const toggleCamera = () => {
    // Toggle camera logic
    setCallState(prev => ({
      ...prev,
      participants: prev.participants.map(p =>
        p.session_id === 'local' ? { ...p, video: !p.video } : p
      )
    }))
  }

  const toggleMicrophone = () => {
    // Toggle microphone logic
    setCallState(prev => ({
      ...prev,
      participants: prev.participants.map(p =>
        p.session_id === 'local' ? { ...p, audio: !p.audio } : p
      )
    }))
  }

  const toggleScreenShare = () => {
    // Toggle screen sharing logic
    setCallState(prev => ({
      ...prev,
      isScreenSharing: !prev.isScreenSharing,
      participants: prev.participants.map(p =>
        p.session_id === 'local' ? { ...p, screen: !p.screen } : p
      )
    }))
  }

  const toggleRecording = () => {
    // Toggle recording logic
    setCallState(prev => ({
      ...prev,
      isRecording: !prev.isRecording
    }))
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const getCallStatus = () => {
    if (callState.error) return { color: 'destructive', text: 'Connection Error', icon: AlertCircle }
    if (callState.isLoading) return { color: 'secondary', text: 'Connecting...', icon: Clock }
    if (callState.isJoined) return { color: 'default', text: 'In Call', icon: CheckCircle }
    return { color: 'outline', text: 'Ready to Join', icon: Video }
  }

  const status = getCallStatus()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Video Consultation
            </div>
            <Badge variant={status.color as any} className="flex items-center gap-1">
              <status.icon className="h-3 w-3" />
              {status.text}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[600px]">
          {/* Video Area */}
          <div className="flex-1 bg-gray-900 rounded-lg overflow-hidden relative">
            <div ref={videoRef} className="w-full h-full flex items-center justify-center">
              {!callState.isJoined ? (
                <div className="text-center text-white">
                  <Video className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">
                    {isDoctor ? 'Waiting for patient to join...' : 'Join the video consultation'}
                  </h3>
                  <p className="text-gray-400 mb-4">
                    {isDoctor 
                      ? `Consultation with ${appointment.patient?.first_name} ${appointment.patient?.last_name}`
                      : `Consultation with Dr. ${appointment.doctor?.first_name} ${appointment.doctor?.last_name}`
                    }
                  </p>
                  {!roomInfo ? (
                    <div className="space-y-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                      <p className="text-sm">Setting up video room...</p>
                    </div>
                  ) : (
                    <Button onClick={joinCall} disabled={callState.isLoading}>
                      {callState.isLoading ? 'Joining...' : 'Join Call'}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="w-full h-full">
                  {/* Video grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-full">
                    {callState.participants.map((participant) => (
                      <div key={participant.session_id} className="relative bg-gray-800 rounded-lg overflow-hidden">
                        <div className="aspect-video flex items-center justify-center">
                          {participant.video ? (
                            <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                              <User className="h-12 w-12 text-gray-600" />
                            </div>
                          ) : (
                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                              <VideoOff className="h-12 w-12 text-gray-600" />
                            </div>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 rounded px-2 py-1">
                          <p className="text-white text-sm">{participant.user_name}</p>
                        </div>
                        <div className="absolute top-2 right-2 flex gap-1">
                          {!participant.audio && (
                            <div className="bg-red-500 rounded-full p-1">
                              <MicOff className="h-3 w-3 text-white" />
                            </div>
                          )}
                          {participant.screen && (
                            <div className="bg-blue-500 rounded-full p-1">
                              <Monitor className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Call controls overlay */}
              {callState.isJoined && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 rounded-full px-4 py-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={toggleCamera}
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      {callState.participants.find(p => p.session_id === 'local')?.video ? (
                        <Video className="h-4 w-4" />
                      ) : (
                        <VideoOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={toggleMicrophone}
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      {callState.participants.find(p => p.session_id === 'local')?.audio ? (
                        <Mic className="h-4 w-4" />
                      ) : (
                        <MicOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={toggleScreenShare}
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      {callState.isScreenSharing ? (
                        <MonitorOff className="h-4 w-4" />
                      ) : (
                        <Monitor className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={toggleRecording}
                      className={`text-white hover:bg-white hover:bg-opacity-20 ${
                        callState.isRecording ? 'text-red-500' : ''
                      }`}
                    >
                      <div className="w-3 h-3 rounded-full bg-current" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={leaveCall}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Call info overlay */}
              <div className="absolute top-4 left-4 bg-black bg-opacity-50 rounded px-3 py-2">
                <div className="text-white text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {formatDuration(callState.duration)}
                  </div>
                  {callState.isRecording && (
                    <div className="flex items-center gap-1 text-red-500">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      Recording
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar with chat and participant info */}
          <div className="w-80 border-t border-gray-200 p-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Participants</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4" />
                    <span>Dr. {appointment.doctor?.first_name} {appointment.doctor?.last_name}</span>
                    <Badge variant="outline" className="text-xs">Doctor</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4" />
                    <span>{appointment.patient?.first_name} {appointment.patient?.last_name}</span>
                    <Badge variant="outline" className="text-xs">Patient</Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Appointment Details</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Type: {appointment.appointment_type}</p>
                  <p>Scheduled: {format(new Date(appointment.scheduled_at), 'PPP')}</p>
                  <p>Duration: {formatDuration(callState.duration)}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Quick Actions</h4>
                <div className="space-y-2">
                  <Button size="sm" variant="outline" className="w-full justify-start">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Open Chat
                  </Button>
                  <Button size="sm" variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    View Records
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Import User icon
import { User, FileText } from 'lucide-react'
