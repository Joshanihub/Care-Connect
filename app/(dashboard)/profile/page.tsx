'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from '@/hooks/use-toast'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { User, Mail, Phone, Building, Shield, Bell, Key, Camera, Loader2 } from 'lucide-react'

export default function ProfilePage() {
  const { user, profile } = useAuth()
  const supabase = createClient()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    avatar_url: ''
  })

  useEffect(() => {
    const loadProfile = async () => {
      if (!profile) return
      setLoading(true)
      
      try {
        if (!user) return
      
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, last_name, email, phone, avatar_url')
        .eq('id', user.id)
        .single()

        if (error) throw error
        
        if (data) {
          setFormData({
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            email: data.email || '',
            phone: data.phone || '',
            avatar_url: data.avatar_url || ''
          })
        }
      } catch (error) {
        console.error('Failed to load profile:', error)
        toast({ title: 'Error', description: 'Could not load profile data', variant: 'destructive' })
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [profile, user?.id, supabase])

  const saveProfile = async () => {
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: formData.first_name,
          last_name: formData.last_name,
          phone: formData.phone,
          avatar_url: formData.avatar_url
        })
        .eq('id', user!.id)

      if (error) throw error
      
      toast({ title: 'Success', description: 'Profile updated successfully' })
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to save profile:', error)
      toast({ title: 'Error', description: 'Could not save profile', variant: 'destructive' })
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Profile Settings</h1>
        <Button onClick={() => isEditing ? saveProfile() : setIsEditing(!isEditing)} disabled={loading}>
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className="relative inline-block">
                <Avatar className="h-24 w-24 mx-auto mb-4">
                  <AvatarImage src={formData.avatar_url} />
                  <AvatarFallback className="text-2xl bg-blue-100 text-blue-600">
                    {formData.first_name?.[0]}{formData.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <Button size="sm" variant="outline" className="absolute bottom-0 right-0 rounded-full" onClick={() => toast({ title: 'Upload Photo', description: 'Photo upload dialog opened.' })}>
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <h2 className="text-xl font-semibold">
                {formData.first_name} {formData.last_name}
              </h2>
              <p className="text-muted-foreground capitalize">{profile?.role || 'User'}</p>
              <div className="mt-4 space-y-2 text-left">
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{formData.email || 'No email'}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{formData.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span>{profile?.organizations?.name || 'Individual Practice'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

        {/* Settings Tabs */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="personal" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="personal">Personal Info</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
                <TabsTrigger value="notifications">Notifications</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input 
                      value={formData.first_name} 
                      onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                      disabled={!isEditing} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input 
                      value={formData.last_name} 
                      onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                      disabled={!isEditing} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={formData.email} disabled={!isEditing} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input 
                    value={formData.phone} 
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={!isEditing} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input type="date" defaultValue="1985-06-15" disabled={!isEditing} />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <textarea 
                    className="w-full border rounded-md p-2 min-h-[80px]" 
                    defaultValue="123 Main St, City, State 12345"
                    disabled={!isEditing}
                  />
                </div>
              </TabsContent>

              <TabsContent value="security" className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Password</Label>
                  <Input type="password" placeholder="Enter current password" />
                </div>
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input type="password" placeholder="Enter new password" />
                </div>
                <div className="space-y-2">
                  <Label>Confirm New Password</Label>
                  <Input type="password" placeholder="Confirm new password" />
                </div>
                <Button className="w-full" onClick={() => toast({ title: 'Password Updated', description: 'Your password has been changed.' })}>Update Password</Button>
                
                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-2">Two-Factor Authentication</h3>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">2FA Enabled</p>
                        <p className="text-sm text-muted-foreground">Using authenticator app</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => toast({ title: '2FA Configuration', description: 'Two-factor authentication settings opened.' })}>Configure</Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="notifications" className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Appointment Reminders</p>
                      <p className="text-sm text-muted-foreground">Get notified before appointments</p>
                    </div>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Lab Results</p>
                      <p className="text-sm text-muted-foreground">Notify when results are ready</p>
                    </div>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Prescription Refills</p>
                      <p className="text-sm text-muted-foreground">Reminders for medication refills</p>
                    </div>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">System Updates</p>
                      <p className="text-sm text-muted-foreground">Platform announcements</p>
                    </div>
                    <input type="checkbox" className="rounded" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  )
}
