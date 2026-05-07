import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Stethoscope, Mail, Lock, User } from 'lucide-react'

export default function LoginPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Stethoscope className="h-8 w-8 text-blue-600" />
        </div>
        <CardTitle className="text-2xl">Welcome to CareConnect</CardTitle>
        <p className="text-muted-foreground">Sign in to your healthcare portal</p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="patient" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="patient">Patient</TabsTrigger>
            <TabsTrigger value="doctor">Doctor</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>
          
          <TabsContent value="patient" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="patient-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="patient-email" placeholder="patient@example.com" className="pl-9" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="patient-password" type="password" placeholder="••••••••" className="pl-9" />
              </div>
            </div>
            <Button className="w-full">Sign In as Patient</Button>
            <div className="text-center">
              <Link href="/register" className="text-sm text-blue-600 hover:underline">
                Don't have an account? Sign up
              </Link>
            </div>
          </TabsContent>
          
          <TabsContent value="doctor" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="doctor-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="doctor-email" placeholder="doctor@clinic.com" className="pl-9" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="doctor-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="doctor-password" type="password" placeholder="••••••••" className="pl-9" />
              </div>
            </div>
            <Button className="w-full">Sign In as Doctor</Button>
            <div className="text-center">
              <Link href="/register" className="text-sm text-blue-600 hover:underline">
                Don't have an account? Sign up
              </Link>
            </div>
          </TabsContent>
          
          <TabsContent value="admin" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="admin-email" placeholder="admin@clinic.com" className="pl-9" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="admin-password" type="password" placeholder="••••••••" className="pl-9" />
              </div>
            </div>
            <Button className="w-full">Sign In as Admin</Button>
            <div className="text-center">
              <Link href="/register" className="text-sm text-blue-600 hover:underline">
                Don't have an account? Sign up
              </Link>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">
            ← Back to Home
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
