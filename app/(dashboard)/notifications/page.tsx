'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRouter } from 'next/navigation'
import { Bell, Calendar, Pill, FlaskConical, MessageSquare, AlertTriangle, CheckCircle, X, Settings } from 'lucide-react'

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Appointment Reminder', message: 'Your appointment with Dr. Sarah Johnson is tomorrow at 10:00 AM', date: '2026-05-07', type: 'appointment', read: false, priority: 'normal' },
    { id: 2, title: 'Lab Results Ready', message: 'Your blood test results are now available. Click to view.', date: '2026-05-06', type: 'lab', read: false, priority: 'high' },
    { id: 3, title: 'Prescription Refill', message: 'Your prescription for Lisinopril is ready for pickup', date: '2026-05-05', type: 'prescription', read: true, priority: 'normal' },
    { id: 4, title: 'New Message', message: 'Dr. Michael Chen sent you a message regarding your recent visit', date: '2026-05-04', type: 'message', read: true, priority: 'normal' },
    { id: 5, title: 'Urgent: Appointment Changed', message: 'Your appointment has been rescheduled to 3:00 PM due to doctor availability', date: '2026-05-03', type: 'appointment', read: true, priority: 'urgent' },
    { id: 6, title: 'System Maintenance', message: 'CareConnect will undergo maintenance tonight from 11 PM to 2 AM', date: '2026-05-02', type: 'system', read: true, priority: 'low' },
  ])

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'appointment': return <Calendar className="h-5 w-5 text-blue-600" />
      case 'lab': return <FlaskConical className="h-5 w-5 text-green-600" />
      case 'prescription': return <Pill className="h-5 w-5 text-purple-600" />
      case 'message': return <MessageSquare className="h-5 w-5 text-orange-600" />
      case 'system': return <Settings className="h-5 w-5 text-gray-600" />
      default: return <Bell className="h-5 w-5 text-blue-600" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'normal': return 'bg-blue-100 text-blue-800'
      case 'low': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.read).length

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">You have {unreadCount} unread notifications {urgentCount > 0 && `(${urgentCount} urgent)`}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}>
            Mark All Read
          </Button>
          <Button variant="outline" onClick={() => router.push('/settings')}>Settings</Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
          <TabsTrigger value="urgent">Urgent ({urgentCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {notifications.map((notification) => (
            <Card key={notification.id} className={notification.read ? 'opacity-75' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-full ${notification.read ? 'bg-gray-100' : 'bg-blue-100'}`}>
                      {getIcon(notification.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className={`font-semibold ${!notification.read ? 'text-blue-900' : ''}`}>
                          {notification.title}
                        </h3>
                        {!notification.read && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(notification.priority)}`}>
                          {notification.priority}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {!notification.read && (
                      <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => deleteNotification(notification.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          {notifications.filter(n => !n.read).map((notification) => (
            <Card key={notification.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      {getIcon(notification.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-blue-900">{notification.title}</h3>
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(notification.priority)}`}>
                          {notification.priority}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => deleteNotification(notification.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="urgent" className="space-y-4">
          {notifications.filter(n => n.priority === 'urgent').map((notification) => (
            <Card key={notification.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-red-100 p-3 rounded-full">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-red-900">{notification.title}</h3>
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">urgent</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {!notification.read && (
                      <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => deleteNotification(notification.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
