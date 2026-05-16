import { useEffect, useCallback, useRef } from 'react'
import { useTelemedicineStore } from '@/stores/telemedicine-store'
import { useAuth } from '@/contexts/auth-context'
import { Database } from '@/types/database'

export interface UseTelemedicineOptions {
  autoJoin?: boolean
  enableRecording?: boolean
  enableScreenShare?: boolean
  emergencyContacts?: string[]
}

export function useTelemedicine(
  appointment: Database['public']['Tables']['appointments']['Row'] & {
    patient?: Database['public']['Tables']['profiles']['Row']
    doctor?: Database['public']['Tables']['profiles']['Row']
  },
  options: UseTelemedicineOptions = {}
) {
  const { user, profile } = useAuth()
  const {
    // State
    callObject,
    roomInfo,
    isJoined,
    isLoading,
    error,
    participants,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenSharing,
    isRecording,
    startTime,
    endTime,
    duration,
    callQuality,
    chatMessages,
    emergencyMode,
    fallbackActivated,
    consentGiven,
    recordingConsent,
    hipaaCompliance,
    
    // Actions
    createRoom,
    joinCall,
    leaveCall,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,
    toggleRecording,
    updateParticipant,
    removeParticipant,
    addChatMessage,
    updateCallQuality,
    monitorNetworkQuality,
    activateEmergencyMode,
    activateFallback,
    giveConsent,
    giveRecordingConsent,
    reset,
    setError,
    setLoading,
  } = useTelemedicineStore()

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const isDoctor = profile?.role === 'doctor'
  const isPatient = profile?.role === 'patient'

  // Duration tracking
  useEffect(() => {
    if (startTime) {
      intervalRef.current = setInterval(() => {
        const currentDuration = Math.floor((Date.now() - startTime.getTime()) / 1000)
        // Update duration in store if needed
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [startTime])

  // Auto-join functionality
  useEffect(() => {
    if (options.autoJoin && roomInfo && !isJoined && !isLoading) {
      const token = isDoctor ? roomInfo.doctorToken : roomInfo.patientToken
      if (token) {
        joinCall(token, roomInfo.url)
      }
    }
  }, [options.autoJoin, roomInfo, isJoined, isLoading, isDoctor, joinCall])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (callObject) {
        leaveCall()
      }
    }
  }, [callObject, leaveCall])

  // Initialize room
  const initializeRoom = useCallback(async () => {
    if (!roomInfo && !isLoading) {
      await createRoom({
        appointmentId: appointment.id,
        doctorId: appointment.doctor_id,
        patientId: appointment.patient_id,
        enableRecording: options.enableRecording ?? true,
        enableScreenShare: options.enableScreenShare ?? true,
      })
    }
  }, [roomInfo, isLoading, createRoom, appointment, options])

  // Enhanced join call with validation
  const handleJoinCall = useCallback(async () => {
    if (!roomInfo) {
      await initializeRoom()
      return
    }

    if (!consentGiven) {
      setError('Consent required to join telemedicine consultation')
      return
    }

    const token = isDoctor ? roomInfo.doctorToken : roomInfo.patientToken
    if (token) {
      await joinCall(token, roomInfo.url)
    }
  }, [roomInfo, consentGiven, isDoctor, joinCall, initializeRoom, setError])

  // Enhanced leave call with status update
  const handleLeaveCall = useCallback(async () => {
    try {
      // Update appointment status
      await fetch('/api/appointments/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          status: 'completed',
        }),
      })

      // Log call completion
      await fetch('/api/telemedicine/log-call-completion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          duration,
          participants: participants.length,
          endTime: new Date().toISOString(),
        }),
      })

      await leaveCall()
    } catch (error) {
      console.error('Error during call cleanup:', error)
      setError('Failed to properly end consultation')
    }
  }, [appointment.id, duration, participants.length, leaveCall, setError])

  // Emergency contact
  const handleEmergencyContact = useCallback(async (contactId: string) => {
    try {
      await fetch('/api/telemedicine/emergency-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          contactId,
          reason: 'Emergency during telemedicine consultation',
        }),
      })

      activateEmergencyMode()
      addChatMessage('Emergency contact notified', 'system')
    } catch (error) {
      console.error('Failed to notify emergency contact:', error)
      setError('Failed to notify emergency contact')
    }
  }, [appointment.id, activateEmergencyMode, addChatMessage, setError])

  // Quality monitoring with alerts
  const handleQualityIssue = useCallback(() => {
    if (callQuality === 'poor') {
      addChatMessage('Poor connection quality detected. Consider switching networks.', 'system')
      
      if (isDoctor) {
        // Suggest fallback for doctor
        addChatMessage('Fallback communication options available in settings.', 'system')
      }
    }
  }, [callQuality, isDoctor, addChatMessage])

  // Monitor quality changes
  useEffect(() => {
    handleQualityIssue()
  }, [callQuality, handleQualityIssue])

  // Chat functionality
  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || !isJoined) return

    addChatMessage(messageText, 'text')

    // Send message to other participants via real-time channel
    try {
      await fetch('/api/telemedicine/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          message: messageText,
          senderId: user?.id,
        }),
      })
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }, [isJoined, appointment.id, user?.id, addChatMessage])

  // Recording consent management
  const requestRecordingConsent = useCallback(async () => {
    if (!recordingConsent && isDoctor) {
      // Request consent from patient
      try {
        await fetch('/api/telemedicine/request-recording-consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appointmentId: appointment.id,
            patientId: appointment.patient_id,
          }),
        })
        
        addChatMessage('Recording consent requested from patient', 'system')
      } catch (error) {
        console.error('Failed to request recording consent:', error)
      }
    }
  }, [recordingConsent, isDoctor, appointment.id, appointment.patient_id, addChatMessage])

  // Format duration for display
  const formatDuration = useCallback((seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }, [])

  // Get call status for UI
  const getCallStatus = useCallback(() => {
    if (emergencyMode) return { color: 'destructive', text: 'Emergency Mode', icon: 'AlertTriangle' }
    if (fallbackActivated) return { color: 'secondary', text: 'Fallback Active', icon: 'WifiOff' }
    if (error) return { color: 'destructive', text: 'Connection Error', icon: 'AlertCircle' }
    if (isLoading) return { color: 'secondary', text: 'Connecting...', icon: 'Clock' }
    if (isJoined) return { color: 'default', text: 'In Call', icon: 'CheckCircle' }
    return { color: 'outline', text: 'Ready to Join', icon: 'Video' }
  }, [emergencyMode, fallbackActivated, error, isLoading, isJoined])

  return {
    // State
    callObject,
    roomInfo,
    isJoined,
    isLoading,
    error,
    participants,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenSharing,
    isRecording,
    startTime,
    endTime,
    duration,
    callQuality,
    chatMessages,
    emergencyMode,
    fallbackActivated,
    consentGiven,
    recordingConsent,
    hipaaCompliance,
    
    // User info
    isDoctor,
    isPatient,
    
    // Actions
    initializeRoom,
    handleJoinCall,
    handleLeaveCall,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,
    toggleRecording,
    sendMessage,
    handleEmergencyContact,
    requestRecordingConsent,
    giveConsent,
    giveRecordingConsent,
    activateEmergencyMode,
    activateFallback,
    
    // Utilities
    formatDuration,
    getCallStatus,
    reset,
    
    // Options
    options,
  }
}
