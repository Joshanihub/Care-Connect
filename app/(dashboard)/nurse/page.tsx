'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { Users, Heart, Thermometer, Clipboard, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

export default function NurseDashboard() {
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Administer Insulin - Room 102', sub: 'Due in 15 minutes', color: 'red', completed: false },
    { id: 2, text: 'Change Dressing - Room 105', sub: 'Due in 30 minutes', color: 'yellow', completed: false },
    { id: 3, text: 'Collect Blood Sample - Room 103', sub: 'Due in 1 hour', color: 'blue', completed: false },
  ])

  const completeTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: true } : t))
    toast({ title: 'Task Completed', description: 'Task marked as done.' })
  }
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Nurse Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast({ title: 'Schedule', description: 'Opening schedule view...' })}>View Schedule</Button>
          <Button onClick={() => toast({ title: 'Add Vitals', description: 'Vitals recording form opened.' })}>Add Vitals</Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Patients Today</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">8 remaining</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vitals Recorded</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">16</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <Clipboard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">3 urgent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Wait Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 min</div>
            <p className="text-xs text-muted-foreground">Normal range</p>
          </CardContent>
        </Card>
      </div>

      {/* Patient Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Sarah Miller</p>
                  <p className="text-sm text-muted-foreground">Room 102 - Annual Checkup</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Urgent: High BP</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Record Vitals', description: 'Recording vitals for Sarah Miller.' })}>Record Vitals</Button>
                <Button size="sm" onClick={() => toast({ title: 'Room Prepared', description: 'Room 102 marked as ready.' })}>Prepare Room</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">James Wilson</p>
                  <p className="text-sm text-muted-foreground">Room 105 - Follow-up</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Record Vitals', description: 'Recording vitals for patient.' })}>Record Vitals</Button>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Patient Chart', description: 'Opening patient chart...' })}>View Chart</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Maria Garcia</p>
                  <p className="text-sm text-muted-foreground">Room 103 - Lab Results</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Record Vitals', description: 'Recording vitals for patient.' })}>Record Vitals</Button>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Patient Chart', description: 'Opening patient chart...' })}>View Chart</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vitals Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-5 w-5" />
              Recent Vital Signs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Sarah Miller</p>
                  <p className="text-sm text-muted-foreground">BP: 140/90 | HR: 88 | Temp: 98.6°F</p>
                </div>
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">James Wilson</p>
                  <p className="text-sm text-muted-foreground">BP: 120/80 | HR: 72 | Temp: 98.2°F</p>
                </div>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Maria Garcia</p>
                  <p className="text-sm text-muted-foreground">BP: 118/78 | HR: 76 | Temp: 98.4°F</p>
                </div>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clipboard className="h-5 w-5" />
              Tasks & Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasks.filter(t => !t.completed).map((task) => (
                <div key={task.id} className={`flex items-center justify-between p-3 bg-${task.color}-50 rounded-lg`}>
                  <div>
                    <p className={`font-medium text-${task.color}-800`}>{task.text}</p>
                    <p className={`text-sm text-${task.color}-600`}>{task.sub}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => completeTask(task.id)}>Complete</Button>
                </div>
              ))}
              {tasks.every(t => t.completed) && <p className="text-center text-muted-foreground">All tasks completed!</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
