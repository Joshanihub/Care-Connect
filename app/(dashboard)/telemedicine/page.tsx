'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useState } from 'react'
import { toast } from '@/hooks/use-toast'
import { Video, Phone, Calendar, Clock, User, Monitor, Mic, MicOff, VideoOff, PhoneOff, MessageSquare, ScreenShare } from 'lucide-react'

export default function TelemedicinePage() {
  const [micOn, setMicOn] = useState(true)
  const [videoOn, setVideoOn] = useState(true)
  const [screenSharing, setScreenSharing] = useState(false)
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Telemedicine</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Video className="mr-2 h-4 w-4" />
              Start New Consultation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Start Video Consultation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient Name</Label>
                <Input placeholder="Enter patient name" />
              </div>
              <div className="space-y-2">
                <Label>Consultation Type</Label>
                <select className="w-full border rounded-md p-2">
                  <option>Follow-up</option>
                  <option>New Consultation</option>
                  <option>Urgent Care</option>
                  <option>Medication Review</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Reason for Visit</Label>
                <textarea className="w-full border rounded-md p-2 min-h-[80px]" placeholder="Brief description..." />
              </div>
              <Button className="w-full" onClick={() => toast({ title: 'Video Call Started', description: 'Connecting to patient...' })}>Start Video Call</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Consultation Room */}
      <Card className="bg-gray-900 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">Video Consultation Room</h2>
              <p className="text-gray-400">Ready to connect with patients</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Online</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-gray-800 rounded-lg aspect-video flex items-center justify-center">
              <div className="text-center">
                <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-400">Your Camera</p>
                <p className="text-xs text-gray-500">Camera is ready</p>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg aspect-video flex items-center justify-center">
              <div className="text-center">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-400">Patient View</p>
                <p className="text-xs text-gray-500">Waiting for patient...</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <Button variant="outline" size="icon" className="rounded-full bg-gray-700 border-gray-600" onClick={() => { setMicOn(!micOn); toast({ title: micOn ? 'Mic Muted' : 'Mic On' }) }}>
              {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-gray-700 border-gray-600" onClick={() => { setVideoOn(!videoOn); toast({ title: videoOn ? 'Camera Off' : 'Camera On' }) }}>
              {videoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-gray-700 border-gray-600" onClick={() => { setScreenSharing(!screenSharing); toast({ title: screenSharing ? 'Screen Share Stopped' : 'Screen Sharing Started' }) }}>
              <ScreenShare className="h-5 w-5" />
            </Button>
            <Button variant="destructive" size="icon" className="rounded-full" onClick={() => toast({ title: 'Call Ended', description: 'Video consultation ended.' })}>
              <PhoneOff className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Video Consultations */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Video Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Video className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold">John Smith</h3>
                  <p className="text-sm text-muted-foreground">Follow-up Consultation</p>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> Today</span>
                    <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> 2:00 PM</span>
                  </div>
                </div>
              </div>
              <Button size="sm" onClick={() => toast({ title: 'Joining Call', description: 'Connecting to video consultation...' })}>Join Now</Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Video className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Emily Johnson</h3>
                  <p className="text-sm text-muted-foreground">New Consultation</p>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> Tomorrow</span>
                    <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> 10:30 AM</span>
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast({ title: 'Room Ready', description: 'Consultation room prepared.' })}>Prepare Room</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Consultations */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <Phone className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Robert Davis</h3>
                  <p className="text-sm text-muted-foreground">Medication Review</p>
                  <p className="text-sm text-muted-foreground">Duration: 15 minutes</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast({ title: 'Consultation Notes', description: 'Loading session notes...' })}>View Notes</Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="bg-purple-100 p-3 rounded-full">
                  <MessageSquare className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Lisa Wilson</h3>
                  <p className="text-sm text-muted-foreground">Chat Consultation</p>
                  <p className="text-sm text-muted-foreground">Duration: 8 minutes</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast({ title: 'Transcript', description: 'Loading chat transcript...' })}>View Transcript</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
