'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { AlertTriangle, Bell, CheckCircle, Settings, X } from 'lucide-react'

export default function NotificationsPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<any[]>([])

  const loadNotifications = async () => {
    if (!user) return
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) toast({ title: 'Could not load notifications', description: error.message, variant: 'destructive' })
    setNotifications(data || [])
  }

  useEffect(() => {
    loadNotifications()
  }, [user?.id])

  const markAsRead = async (id: string) => {
    const { error } = await supabase.from('notifications').update({ is_read: true, read_at: new Date().toISOString() }).eq('id', id)
    if (error) toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
    await loadNotifications()
  }

  const deleteNotification = async (id: string) => {
    const { error } = await supabase.from('notifications').delete().eq('id', id)
    if (error) toast({ title: 'Delete failed', description: error.message, variant: 'destructive' })
    await loadNotifications()
  }

  const markAllRead = async () => {
    if (!user) return
    const { error } = await supabase.from('notifications').update({ is_read: true, read_at: new Date().toISOString() }).eq('user_id', user.id).eq('is_read', false)
    if (error) toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
    await loadNotifications()
  }

  const unread = notifications.filter((notification) => !notification.is_read)
  const urgent = notifications.filter((notification) => notification.type?.includes('urgent') || notification.data?.priority === 'urgent')

  const renderNotifications = (rows: any[]) => (
    <div className="space-y-4">
      {rows.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No notifications found.</CardContent></Card>}
      {rows.map((notification) => (
        <Card key={notification.id} className={notification.is_read ? 'opacity-75' : ''}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className={`rounded-full p-3 ${notification.is_read ? 'bg-slate-100' : 'bg-sky-100'}`}>
                  <Bell className="h-5 w-5 text-sky-700" />
                </div>
                <div>
                  <h3 className="font-semibold">{notification.title}</h3>
                  <p className="text-sm text-muted-foreground">{notification.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(notification.created_at).toLocaleString()} · {notification.channel}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {!notification.is_read && <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}><CheckCircle className="h-4 w-4" /></Button>}
                <Button size="sm" variant="outline" onClick={() => deleteNotification(notification.id)}><X className="h-4 w-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">{unread.length} unread notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllRead}>Mark All Read</Button>
          <Button variant="outline" onClick={() => router.push('/settings')}><Settings className="mr-2 h-4 w-4" />Settings</Button>
        </div>
      </div>
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList><TabsTrigger value="all">All ({notifications.length})</TabsTrigger><TabsTrigger value="unread">Unread ({unread.length})</TabsTrigger><TabsTrigger value="urgent">Urgent ({urgent.length})</TabsTrigger></TabsList>
        <TabsContent value="all">{renderNotifications(notifications)}</TabsContent>
        <TabsContent value="unread">{renderNotifications(unread)}</TabsContent>
        <TabsContent value="urgent">{renderNotifications(urgent)}</TabsContent>
      </Tabs>
    </div>
  )
}
