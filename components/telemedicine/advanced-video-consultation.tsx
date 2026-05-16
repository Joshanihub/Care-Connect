'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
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
  CheckCircle,
  AlertTriangle,
  WifiOff,
  FileText,
  Settings,
  Activity,
  Shield,
  PhoneCall,
  Volume2,
  VolumeX,
  Camera,
  CameraOff,
  ScreenShare,
  ScreenShareOff,
  Circle,
  Square,
  User,
  Heart,
  Zap
} from 'lucide-react'
import { format } from 'date-fns'
import { useTelemedicine } from '@/hooks/useTelemedicine'
import { Database } from '@/types/database'

interface AdvancedVideoConsultationProps {
  appointment: Database['public']['Tables']['appointments']['Row'] & {
    patient?: Database['public']['Tables']['profiles']['Row']
    doctor?: Database['public']['Tables']['profiles']['Row']
  }
  isOpen: boolean
  onClose: () => void
}

export function AdvancedVideoConsultation({ appointment, isOpen, onClose }: AdvancedVideoConsultationProps) {
  const [activeTab, setActiveTab] = useState('video')
  const [chatInput, setChatInput] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [showEmergency, setShowEmergency] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  
  const {
    // State
    isJoined,
    isLoading,
    error,
    participants,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenSharing,
    isRecording,
    startTime,
    duration,
    callQuality,
    chatMessages,
    emergencyMode,
    fallbackActivated,
    consentGiven,
    recordingConsent,
    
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
    
    // Utilities
    formatDuration,
    getCallStatus,
  } = useTelemedicine(appointment, {
    autoJoin: false,
    enableRecording: true,
    enableScreenShare: true,
  })

  // Auto-scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chatMessages])

  // Initialize room on open
  useEffect(() => {
    if (isOpen && !isLoading) {
      initializeRoom()
    }
  }, [isOpen, initializeRoom, isLoading])

  const status = getCallStatus()
  const qualityColor = {
    excellent: 'text-green-500',
    good: 'text-blue-500',
    fair: 'text-yellow-500',
    poor: 'text-red-500',
    unknown: 'text-gray-500'
  }[callQuality]

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      sendMessage(chatInput)
      setChatInput('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-hidden">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              <span>Advanced Telemedicine Consultation</span>
            </div>
            <div className="flex items-center gap-2">
              {emergencyMode && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Emergency
                </Badge>
              )}
              {fallbackActivated && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <WifiOff className="h-3 w-3" />
                  Fallback
                </Badge>
              )}
              <Badge variant={status.color as any} className="flex items-center gap-1">
                {React.createElement(status.icon, { className: "h-3 w-3" })}
                {status.text}
              </Badge>
              <Badge variant="outline" className={qualityColor}>
                <Activity className="h-3 w-3 mr-1" />
                {callQuality}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[85vh]">
          {/* Error Display */}
          {error && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {/* Consent Required */}
          {!consentGiven && (
            <Alert className="mb-4 border-yellow-200 bg-yellow-50">
              <Shield className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <div className="flex items-center justify-between">
                  <span>Telemedicine consent required before joining the consultation</span>
                  <Button size="sm" onClick={giveConsent} className="ml-2">
                    Give Consent
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="video" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Video
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Chat
                {chatMessages.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 text-xs">
                    {chatMessages.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="participants" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Participants
                <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 text-xs">
                  {participants.length + 1}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            {/* Video Tab */}
            <TabsContent value="video" className="flex-1 mt-4">
              <div className="flex gap-4 h-full">
                {/* Main Video Area */}
                <div className="flex-1 bg-gray-900 rounded-lg overflow-hidden relative">
                  {!isJoined ? (
                    <div className="flex items-center justify-center h-full text-white">
                      <div className="text-center">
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
                        {isLoading ? (
                          <div className="space-y-2">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                            <p className="text-sm">Setting up video room...</p>
                          </div>
                        ) : (
                          <Button onClick={handleJoinCall} disabled={!consentGiven}>
                            {consentGiven ? 'Join Consultation' : 'Consent Required'}
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full relative">
                      {/* Video Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-full">
                        {/* Local Video */}
                        <div className="relative bg-gray-800 rounded-lg overflow-hidden">
                          <div className="aspect-video flex items-center justify-center">
                            {isCameraEnabled ? (
                              <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                                <User className="h-12 w-12 text-gray-600" />
                              </div>
                            ) : (
                              <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                <CameraOff className="h-12 w-12 text-gray-600" />
                              </div>
                            )}
                          </div>
                          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 rounded px-2 py-1">
                            <p className="text-white text-sm">You ({isDoctor ? 'Doctor' : 'Patient'})</p>
                          </div>
                          <div className="absolute top-2 right-2 flex gap-1">
                            {!isMicrophoneEnabled && (
                              <div className="bg-red-500 rounded-full p-1">
                                <MicOff className="h-3 w-3 text-white" />
                              </div>
                            )}
                            {isScreenSharing && (
                              <div className="bg-blue-500 rounded-full p-1">
                                <ScreenShare className="h-3 w-3 text-white" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Remote Participants */}
                        {participants.map((participant) => (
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

                      {/* Call Controls */}
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 rounded-full px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={toggleCamera}
                            className="text-white hover:bg-white hover:bg-opacity-20"
                          >
                            {isCameraEnabled ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={toggleMicrophone}
                            className="text-white hover:bg-white hover:bg-opacity-20"
                          >
                            {isMicrophoneEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={toggleScreenShare}
                            className="text-white hover:bg-white hover:bg-opacity-20"
                          >
                            {isScreenSharing ? <ScreenShareOff className="h-4 w-4" /> : <ScreenShare className="h-4 w-4" />}
                          </Button>
                          {isDoctor && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={toggleRecording}
                              disabled={!recordingConsent}
                              className={`text-white hover:bg-white hover:bg-opacity-20 ${
                                isRecording ? 'text-red-500' : ''
                              }`}
                            >
                              {isRecording ? <Square className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={handleLeaveCall}
                          >
                            <Phone className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Call Info */}
                      <div className="absolute top-4 left-4 bg-black bg-opacity-50 rounded px-3 py-2">
                        <div className="text-white text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {formatDuration(duration)}
                          </div>
                          {isRecording && (
                            <div className="flex items-center gap-1 text-red-500">
                              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                              Recording
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Side Panel */}
                <div className="w-80 space-y-4">
                  {/* Quick Actions */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button size="sm" variant="outline" className="w-full justify-start" onClick={() => setActiveTab('chat')}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Open Chat
                      </Button>
                      <Button size="sm" variant="outline" className="w-full justify-start">
                        <FileText className="h-4 w-4 mr-2" />
                        View Records
                      </Button>
                      <Button size="sm" variant="outline" className="w-full justify-start" onClick={() => setShowEmergency(true)}>
                        <PhoneCall className="h-4 w-4 mr-2" />
                        Emergency Contact
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Appointment Details */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Consultation Details</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-gray-600 space-y-1">
                      <p>Type: {appointment.appointment_type}</p>
                      <p>Scheduled: {format(new Date(appointment.scheduled_at), 'PPP')}</p>
                      <p>Duration: {formatDuration(duration)}</p>
                      <p>Quality: {callQuality}</p>
                    </CardContent>
                  </Card>

                  {/* Network Status */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Network Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Connection</span>
                        <Badge className={qualityColor}>{callQuality}</Badge>
                      </div>
                      {fallbackActivated && (
                        <Alert className="border-yellow-200 bg-yellow-50">
                          <WifiOff className="h-4 w-4 text-yellow-600" />
                          <AlertDescription className="text-xs text-yellow-800">
                            Using fallback connection
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Chat Tab */}
            <TabsContent value="chat" className="flex-1 mt-4 flex flex-col">
              <div className="flex-1 flex gap-4">
                <div className="flex-1 flex flex-col bg-gray-50 rounded-lg">
                  <div className="flex-1 p-4">
                    <ScrollArea className="h-full">
                      <div className="space-y-4">
                        {chatMessages.map((msg) => (
                          <div key={msg.id} className={`flex ${msg.sender === 'System' ? 'justify-center' : msg.sender.includes('You') ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs px-3 py-2 rounded-lg ${
                              msg.type === 'system' 
                                ? 'bg-gray-200 text-gray-700 text-sm text-center'
                                : msg.sender.includes('You')
                                ? 'bg-blue-500 text-white'
                                : 'bg-white border'
                            }`}>
                              {msg.type !== 'system' && (
                                <p className="text-xs opacity-75 mb-1">{msg.sender}</p>
                              )}
                              <p className="text-sm">{msg.message}</p>
                              <p className="text-xs opacity-75 mt-1">
                                {format(new Date(msg.timestamp), 'HH:mm')}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={chatEndRef} />
                      </div>
                    </ScrollArea>
                  </div>
                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Textarea
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type your message..."
                        className="flex-1 min-h-[40px] resize-none"
                        disabled={!isJoined}
                      />
                      <Button onClick={handleSendMessage} disabled={!chatInput.trim() || !isJoined}>
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Participants Tab */}
            <TabsContent value="participants" className="flex-1 mt-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Consultation Participants</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <User className="h-8 w-8 text-gray-600" />
                      <div className="flex-1">
                        <p className="font-medium">You ({isDoctor ? 'Doctor' : 'Patient'})</p>
                        <p className="text-sm text-gray-600">
                          Camera: {isCameraEnabled ? 'On' : 'Off'} | 
                          Mic: {isMicrophoneEnabled ? 'On' : 'Off'}
                        </p>
                      </div>
                      <Badge variant="outline">Host</Badge>
                    </div>

                    {participants.map((participant) => (
                      <div key={participant.session_id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <User className="h-8 w-8 text-gray-600" />
                        <div className="flex-1">
                          <p className="font-medium">{participant.user_name}</p>
                          <p className="text-sm text-gray-600">
                            Camera: {participant.video ? 'On' : 'Off'} | 
                            Mic: {participant.audio ? 'On' : 'Off'}
                          </p>
                          {participant.network_quality && (
                            <p className="text-xs text-gray-500">
                              Quality: {participant.network_quality.quality}
                            </p>
                          )}
                        </div>
                        <Badge variant="outline">{participant.role}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="flex-1 mt-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Consultation Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Recording Settings */}
                    {isDoctor && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Recording Settings</h4>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Recording Consent</span>
                          <Button
                            size="sm"
                            variant={recordingConsent ? "default" : "outline"}
                            onClick={giveRecordingConsent}
                          >
                            {recordingConsent ? 'Given' : 'Request'}
                          </Button>
                        </div>
                        {!recordingConsent && (
                          <p className="text-xs text-gray-500">
                            Patient consent required before recording
                          </p>
                        )}
                      </div>
                    )}

                    {/* Emergency Settings */}
                    <div className="space-y-2">
                      <h4 className="font-medium">Emergency Settings</h4>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setShowEmergency(true)}
                        className="w-full"
                      >
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Activate Emergency Mode
                      </Button>
                    </div>

                    {/* Quality Settings */}
                    <div className="space-y-2">
                      <h4 className="font-medium">Quality Settings</h4>
                      <div className="text-sm text-gray-600">
                        <p>Current Quality: {callQuality}</p>
                        <p>Connection Type: {fallbackActivated ? 'Fallback' : 'Primary'}</p>
                      </div>
                    </div>

                    {/* HIPAA Compliance */}
                    <div className="space-y-2">
                      <h4 className="font-medium">Compliance</h4>
                      <div className="flex items-center gap-2 text-sm">
                        <Shield className="h-4 w-4 text-green-600" />
                        <span>HIPAA Compliant</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Heart className="h-4 w-4 text-red-600" />
                        <span>Emergency Services Available</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>

      {/* Emergency Dialog */}
      <Dialog open={showEmergency} onOpenChange={setShowEmergency}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Emergency Contact
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription>
                This will notify emergency contacts and activate emergency protocols. Use only in genuine medical emergencies.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-2">
              <h4 className="font-medium">Emergency Contacts:</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Emergency Services</span>
                  <Button size="sm" variant="outline">911</Button>
                </div>
                <div className="flex justify-between">
                  <span>Hospital Emergency</span>
                  <Button size="sm" variant="outline">Contact</Button>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="destructive" 
                onClick={() => {
                  activateEmergencyMode()
                  setShowEmergency(false)
                }}
                className="flex-1"
              >
                Activate Emergency Mode
              </Button>
              <Button variant="outline" onClick={() => setShowEmergency(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}
