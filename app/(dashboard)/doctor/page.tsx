'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { Calendar, Users, Clock, DollarSign, Star, FileText } from 'lucide-react'

export default function DoctorDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Doctor Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast({ title: 'Schedule', description: 'Opening schedule view...' })}>View Schedule</Button>
          <Button onClick={() => toast({ title: 'Consultation Started', description: 'Video consultation room opened.' })}>Start Consultation</Button>
        </div>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">2 completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">342</div>
            <p className="text-xs text-muted-foreground">+12 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">From 127 reviews</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1,250</div>
            <p className="text-xs text-muted-foreground">From 6 consultations</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Current Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">John Smith</p>
                  <p className="text-sm text-muted-foreground">Routine Checkup</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div>
                  <p className="text-sm font-medium">In Progress</p>
                  <p className="text-xs text-muted-foreground">Started 15 min ago</p>
                </div>
                <Button size="sm" onClick={() => toast({ title: 'Appointment Completed', description: 'John Smith marked as completed.' })}>Complete</Button>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Emily Johnson</p>
                  <p className="text-sm text-muted-foreground">Follow-up Visit</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div>
                  <p className="text-sm font-medium">Waiting</p>
                  <p className="text-xs text-muted-foreground">Est. 10 min</p>
                </div>
                <Button size="sm" onClick={() => toast({ title: 'Appointment Started', description: 'Emily Johnson consultation started.' })}>Start</Button>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Robert Davis</p>
                  <p className="text-sm text-muted-foreground">Initial Consultation</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div>
                  <p className="text-sm font-medium">Scheduled</p>
                  <p className="text-xs text-muted-foreground">3:00 PM</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Appointment Details', description: 'Viewing Robert Davis appointment.' })}>View</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Requests & Messages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Patient Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">JS</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">John Smith</p>
                  <p className="text-sm text-muted-foreground">Question about medication side effects...</p>
                </div>
                <span className="text-xs text-muted-foreground">2h ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-green-600">EJ</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Emily Johnson</p>
                  <p className="text-sm text-muted-foreground">Requesting prescription refill...</p>
                </div>
                <span className="text-xs text-muted-foreground">5h ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-purple-600">RD</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Robert Davis</p>
                  <p className="text-sm text-muted-foreground">Lab results follow-up question...</p>
                </div>
                <span className="text-xs text-muted-foreground">1d ago</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <Clock className="h-4 w-4 text-green-600" />
                <div className="flex-1">
                  <p className="font-medium text-sm">9:00 AM - John Smith</p>
                  <p className="text-xs text-muted-foreground">Routine Checkup - Room 101</p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Done</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <Clock className="h-4 w-4 text-yellow-600" />
                <div className="flex-1">
                  <p className="font-medium text-sm">10:30 AM - Emily Johnson</p>
                  <p className="text-xs text-muted-foreground">Follow-up Visit - Room 102</p>
                </div>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Next</span>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <Clock className="h-4 w-4 text-blue-600" />
                <div className="flex-1">
                  <p className="font-medium text-sm">11:00 AM - Michael Brown</p>
                  <p className="text-xs text-muted-foreground">Diabetes Consultation - Room 103</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Upcoming</span>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <Clock className="h-4 w-4 text-blue-600" />
                <div className="flex-1">
                  <p className="font-medium text-sm">2:00 PM - Lisa Wilson</p>
                  <p className="text-xs text-muted-foreground">Physical Therapy - Room 104</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Upcoming</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">Patient Search</h3>
            <p className="text-sm text-muted-foreground">Find patient records</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Schedule</h3>
            <p className="text-sm text-muted-foreground">Manage appointments</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Analytics</h3>
            <p className="text-sm text-muted-foreground">View performance</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-orange-600" />
            <h3 className="font-medium">Write Note</h3>
            <p className="text-sm text-muted-foreground">Quick clinical note</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
