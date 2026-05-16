import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import DailyIframe from '@daily-co/daily-js'
import type { DailyEvent } from '@daily-co/daily-js'

export interface TelemedicineParticipant {
  session_id: string
  user_id: string
  user_name: string
  audio: boolean
  video: boolean
  screen: boolean
  role: 'doctor' | 'patient' | 'nurse' | 'observer'
  joined_at: Date
  network_quality?: {
    quality: 'excellent' | 'good' | 'fair' | 'poor'
    latency: number
    jitter: number
    packetLoss: number
  }
}

export interface TelemedicineCallState {
  // Core call state
  callObject: any | null
  roomInfo: any | null
  isJoined: boolean
  isLoading: boolean
  error: string | null
  participants: TelemedicineParticipant[]
  
  // Media state
  isCameraEnabled: boolean
  isMicrophoneEnabled: boolean
  isScreenSharing: boolean
  isRecording: boolean
  
  // Call metadata
  startTime: Date | null
  endTime: Date | null
  duration: number
  callQuality: 'excellent' | 'good' | 'fair' | 'poor' | 'unknown'
  
  // Features
  chatMessages: Array<{
    id: string
    sender: string
    message: string
    timestamp: Date
    type: 'text' | 'system' | 'file'
  }>
  
  // Emergency features
  emergencyMode: boolean
  fallbackActivated: boolean
  
  // Compliance
  consentGiven: boolean
  recordingConsent: boolean
  hipaaCompliance: boolean
}

export interface TelemedicineActions {
  // Room management
  createRoom: (appointmentData: any) => Promise<void>
  joinCall: (token: string, roomUrl: string) => Promise<void>
  leaveCall: () => Promise<void>
  
  // Media controls
  toggleCamera: () => Promise<void>
  toggleMicrophone: () => Promise<void>
  toggleScreenShare: () => Promise<void>
  toggleRecording: () => Promise<void>
  
  // Call management
  updateParticipant: (participant: TelemedicineParticipant) => void
  removeParticipant: (sessionId: string) => void
  addChatMessage: (message: string, type?: 'text' | 'system' | 'file') => void
  
  // Quality monitoring
  updateCallQuality: (quality: TelemedicineCallState['callQuality']) => void
  monitorNetworkQuality: () => void
  
  // Emergency features
  activateEmergencyMode: () => void
  activateFallback: () => void
  
  // Compliance
  giveConsent: () => void
  giveRecordingConsent: () => void
  
  // State management
  reset: () => void
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export type TelemedicineStore = TelemedicineCallState & TelemedicineActions

export const useTelemedicineStore = create<TelemedicineStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    callObject: null,
    roomInfo: null,
    isJoined: false,
    isLoading: false,
    error: null,
    participants: [],
    isCameraEnabled: true,
    isMicrophoneEnabled: true,
    isScreenSharing: false,
    isRecording: false,
    startTime: null,
    endTime: null,
    duration: 0,
    callQuality: 'unknown',
    chatMessages: [],
    emergencyMode: false,
    fallbackActivated: false,
    consentGiven: false,
    recordingConsent: false,
    hipaaCompliance: true,

    // Room management
    createRoom: async (appointmentData) => {
      set({ isLoading: true, error: null })
      
      try {
        const response = await fetch('/api/telemedicine/create-room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(appointmentData),
        })

        if (!response.ok) {
          throw new Error('Failed to create video room')
        }

        const data = await response.json()
        set({ roomInfo: data.room, isLoading: false })
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to create room',
          isLoading: false 
        })
      }
    },

    joinCall: async (token, roomUrl) => {
      const state = get()
      if (state.callObject) {
        state.leaveCall()
      }

      set({ isLoading: true, error: null })

      try {
        const callObject = DailyIframe.createCallObject()

        // Set up event listeners
        callObject.on('joined-meeting', () => {
          set({ 
            isJoined: true, 
            startTime: new Date(),
            isLoading: false 
          })
          
          // Start quality monitoring
          const { monitorNetworkQuality } = get()
          monitorNetworkQuality()
        })

        callObject.on('participant-joined', (event: any) => {
          const participant: TelemedicineParticipant = {
            session_id: event.participant.session_id,
            user_id: event.participant.user_id,
            user_name: event.participant.user_name,
            audio: event.participant.tracks?.audio?.state === 'playable',
            video: event.participant.tracks?.video?.state === 'playable',
            screen: event.participant.tracks?.screenVideo?.state === 'playable',
            role: event.participant.user_name?.includes('doctor') ? 'doctor' : 'patient',
            joined_at: new Date(),
          }
          
          set(state => ({
            participants: [...state.participants, participant]
          }))

          // Add system message
          get().addChatMessage(`${participant.user_name} joined the call`, 'system')
        })

        callObject.on('participant-left', (event: any) => {
          set(state => ({
            participants: state.participants.filter(p => p.session_id !== event.participant.session_id)
          }))

          get().addChatMessage(`${event.participant.user_name} left the call`, 'system')
        })

        callObject.on('track-started', (event: any) => {
          const { participants } = get()
          const participant = participants.find(p => p.session_id === event.participant.session_id)
          
          if (participant) {
            const updated = {
              ...participant,
              audio: event.track.kind === 'audio' ? true : participant.audio,
              video: event.track.kind === 'video' ? true : participant.video,
              screen: event.track.kind === 'screenVideo' ? true : participant.screen,
            }
            
            get().updateParticipant(updated)
          }
        })

        callObject.on('track-stopped', (event: any) => {
          const { participants } = get()
          const participant = participants.find(p => p.session_id === event.participant.session_id)
          
          if (participant) {
            const updated = {
              ...participant,
              audio: event.track.kind === 'audio' ? false : participant.audio,
              video: event.track.kind === 'video' ? false : participant.video,
              screen: event.track.kind === 'screenVideo' ? false : participant.screen,
            }
            
            get().updateParticipant(updated)
          }
        })

        callObject.on('recording-started', () => {
          set({ isRecording: true })
          get().addChatMessage('Recording started', 'system')
        })

        callObject.on('recording-stopped', () => {
          set({ isRecording: false })
          get().addChatMessage('Recording stopped', 'system')
        })

        callObject.on('error', (event: any) => {
          set({ 
            error: event.errorMsg || 'Connection error',
            isLoading: false 
          })
          
          // Activate fallback on critical errors
          if (event.error?.type === 'connection-failed') {
            get().activateFallback()
          }
        })

        // Network quality monitoring will be handled via polling

        // Join the meeting
        await callObject.join({ url: roomUrl, token })
        
        set({ callObject })
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to join call',
          isLoading: false 
        })
      }
    },

    leaveCall: async () => {
      const { callObject } = get()
      
      if (callObject) {
        try {
          await callObject.leave()
          callObject.destroy()
        } catch (error) {
          console.error('Error leaving call:', error)
        }
      }

      set({
        callObject: null,
        isJoined: false,
        participants: [],
        startTime: null,
        endTime: new Date(),
        duration: 0,
        isScreenSharing: false,
        isRecording: false,
        callQuality: 'unknown',
        emergencyMode: false,
        fallbackActivated: false,
      })
    },

    // Media controls
    toggleCamera: async () => {
      const { callObject, isCameraEnabled } = get()
      
      if (callObject) {
        try {
          if (isCameraEnabled) {
            await callObject.setLocalVideo(false)
          } else {
            await callObject.setLocalVideo(true)
          }
          set({ isCameraEnabled: !isCameraEnabled })
        } catch (error) {
          set({ error: 'Failed to toggle camera' })
        }
      }
    },

    toggleMicrophone: async () => {
      const { callObject, isMicrophoneEnabled } = get()
      
      if (callObject) {
        try {
          if (isMicrophoneEnabled) {
            await callObject.setLocalAudio(false)
          } else {
            await callObject.setLocalAudio(true)
          }
          set({ isMicrophoneEnabled: !isMicrophoneEnabled })
        } catch (error) {
          set({ error: 'Failed to toggle microphone' })
        }
      }
    },

    toggleScreenShare: async () => {
      const { callObject, isScreenSharing } = get()
      
      if (callObject) {
        try {
          if (isScreenSharing) {
            await callObject.stopScreenShare()
          } else {
            await callObject.startScreenShare()
          }
          set({ isScreenSharing: !isScreenSharing })
        } catch (error) {
          set({ error: 'Failed to toggle screen sharing' })
        }
      }
    },

    toggleRecording: async () => {
      const { callObject, isRecording, recordingConsent } = get()
      
      if (!recordingConsent) {
        set({ error: 'Recording consent required' })
        return
      }
      
      if (callObject) {
        try {
          if (isRecording) {
            await callObject.stopRecording()
          } else {
            await callObject.startRecording()
          }
        } catch (error) {
          set({ error: 'Failed to toggle recording' })
        }
      }
    },

    // Call management
    updateParticipant: (participant) => {
      set(state => ({
        participants: state.participants.map(p => 
          p.session_id === participant.session_id ? participant : p
        )
      }))
    },

    removeParticipant: (sessionId) => {
      set(state => ({
        participants: state.participants.filter(p => p.session_id !== sessionId)
      }))
    },

    addChatMessage: (message, type = 'text') => {
      const { participants } = get()
      const currentUser = participants.find(p => p.session_id === 'local')
      
      set(state => ({
        chatMessages: [...state.chatMessages, {
          id: Date.now().toString(),
          sender: currentUser?.user_name || 'System',
          message,
          timestamp: new Date(),
          type
        }]
      }))
    },

    // Quality monitoring
    updateCallQuality: (quality) => {
      set({ callQuality: quality })
    },

    monitorNetworkQuality: () => {
      const { callObject } = get()
      
      if (callObject) {
        const interval = setInterval(async () => {
          try {
            const stats = await callObject.getNetworkStats()
            const quality = stats.quality || 'unknown'
            get().updateCallQuality(quality)
          } catch (error) {
            console.error('Failed to get network stats:', error)
          }
        }, 5000) // Monitor every 5 seconds

        // Cleanup on unmount
        return () => clearInterval(interval)
      }
    },

    // Emergency features
    activateEmergencyMode: () => {
      set({ emergencyMode: true })
      get().addChatMessage('Emergency mode activated', 'system')
    },

    activateFallback: () => {
      set({ fallbackActivated: true })
      get().addChatMessage('Switched to fallback communication', 'system')
    },

    // Compliance
    giveConsent: () => {
      set({ consentGiven: true })
    },

    giveRecordingConsent: () => {
      set({ recordingConsent: true })
    },

    // State management
    reset: () => {
      const { callObject } = get()
      
      if (callObject) {
        callObject.destroy()
      }
      
      set({
        callObject: null,
        roomInfo: null,
        isJoined: false,
        isLoading: false,
        error: null,
        participants: [],
        isCameraEnabled: true,
        isMicrophoneEnabled: true,
        isScreenSharing: false,
        isRecording: false,
        startTime: null,
        endTime: null,
        duration: 0,
        callQuality: 'unknown',
        chatMessages: [],
        emergencyMode: false,
        fallbackActivated: false,
        consentGiven: false,
        recordingConsent: false,
      })
    },

    setError: (error) => set({ error }),
    setLoading: (loading) => set({ isLoading: loading }),
  }))
)
