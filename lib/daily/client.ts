import DailyIframe, { DailyCall } from '@daily-co/daily-js'

export interface VideoCallConfig {
  roomUrl: string
  token: string
  userName: string
  userRole: 'doctor' | 'patient'
  appointmentId: string
}

export interface VideoCallState {
  isReady: boolean
  isLoading: boolean
  error: string | null
  participants: any[]
  isRecording: boolean
  isScreenSharing: boolean
  startTime: Date | null
  endTime: Date | null
}

export class VideoCallManager {
  private call: DailyCall | null = null
  private state: VideoCallState = {
    isReady: false,
    isLoading: false,
    error: null,
    participants: [],
    isRecording: false,
    isScreenSharing: false,
    startTime: null,
    endTime: null,
  }

  async initializeCall(config: VideoCallConfig): Promise<void> {
    this.state.isLoading = true
    this.state.error = null

    try {
      this.call = DailyIframe.createFrame({
        showLeaveButton: true,
        showFullscreenButton: true,
        iframeStyle: {
          width: '100%',
          height: '100%',
          border: 'none',
          borderRadius: '8px',
        },
      })

      await this.call.join({
        url: config.roomUrl,
        token: config.token,
        userName: config.userName,
      })

      this.state.isReady = true
      this.state.startTime = new Date()

      // Set up event listeners
      this.setupEventListeners()

    } catch (error) {
      this.state.error = error instanceof Error ? error.message : 'Failed to join call'
      throw error
    } finally {
      this.state.isLoading = false
    }
  }

  private setupEventListeners(): void {
    if (!this.call) return

    this.call.on('joined-meeting', () => {
      this.state.isReady = true
    })

    this.call.on('participant-joined', (event) => {
      this.state.participants.push(event.participant)
    })

    this.call.on('participant-left', (event) => {
      this.state.participants = this.state.participants.filter(
        p => p.session_id !== event.participant.session_id
      )
    })

    this.call.on('error', (event) => {
      this.state.error = event.error?.message || 'Unknown error occurred'
    })

    this.call.on('left-meeting', () => {
      this.state.endTime = new Date()
      this.state.isReady = false
    })
  }

  async startRecording(): Promise<void> {
    if (!this.call || !this.state.isReady) {
      throw new Error('Call not ready for recording')
    }

    try {
      await this.call.startRecording()
      this.state.isRecording = true
    } catch (error) {
      this.state.error = 'Failed to start recording'
      throw error
    }
  }

  async stopRecording(): Promise<void> {
    if (!this.call || !this.state.isRecording) {
      return
    }

    try {
      await this.call.stopRecording()
      this.state.isRecording = false
    } catch (error) {
      this.state.error = 'Failed to stop recording'
      throw error
    }
  }

  async startScreenShare(): Promise<void> {
    if (!this.call || !this.state.isReady) {
      throw new Error('Call not ready for screen sharing')
    }

    try {
      await this.call.startScreenShare()
      this.state.isScreenSharing = true
    } catch (error) {
      this.state.error = 'Failed to start screen sharing'
      throw error
    }
  }

  async stopScreenShare(): Promise<void> {
    if (!this.call || !this.state.isScreenSharing) {
      return
    }

    try {
      await this.call.stopScreenShare()
      this.state.isScreenSharing = false
    } catch (error) {
      this.state.error = 'Failed to stop screen sharing'
      throw error
    }
  }

  async toggleCamera(): Promise<void> {
    if (!this.call || !this.state.isReady) {
      return
    }

    const isCameraOn = this.call.localVideo()
    if (isCameraOn) {
      await this.call.setLocalVideo(false)
    } else {
      await this.call.setLocalVideo(true)
    }
  }

  async toggleMicrophone(): Promise<void> {
    if (!this.call || !this.state.isReady) {
      return
    }

    const isMicOn = this.call.localAudio()
    if (isMicOn) {
      await this.call.setLocalAudio(false)
    } else {
      await this.call.setLocalAudio(true)
    }
  }

  async leaveCall(): Promise<void> {
    if (!this.call) {
      return
    }

    try {
      await this.call.leave()
      this.state.endTime = new Date()
      this.state.isReady = false
    } catch (error) {
      console.error('Error leaving call:', error)
    }
  }

  getState(): VideoCallState {
    return { ...this.state }
  }

  getCall(): DailyCall | null {
    return this.call
  }

  getCallDuration(): number {
    if (!this.state.startTime) return 0
    const endTime = this.state.endTime || new Date()
    return Math.floor((endTime.getTime() - this.state.startTime.getTime()) / 1000)
  }

  async destroy(): Promise<void> {
    if (this.call) {
      await this.leaveCall()
      this.call.destroy()
      this.call = null
    }
  }
}

export function createVideoCallManager(): VideoCallManager {
  return new VideoCallManager()
}

export interface VideoCallOptions {
  enableRecording?: boolean
  enableScreenShare?: boolean
  enableChat?: boolean
  maxDuration?: number // in minutes
  autoRecord?: boolean
}

export const defaultVideoCallOptions: VideoCallOptions = {
  enableRecording: true,
  enableScreenShare: true,
  enableChat: true,
  maxDuration: 60, // 60 minutes default
  autoRecord: false,
}
