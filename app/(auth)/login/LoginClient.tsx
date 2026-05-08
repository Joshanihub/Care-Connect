'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Stethoscope, Mail, Lock, Loader2, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'

function LoginContent() {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<{ message: string, type: 'invalid-credentials' | 'rate-limit' | 'not-verified' | 'general' } | null>(null)
  const [resending, setResending] = useState(false)
  const [role, setRole] = useState('patient')
  const { signIn } = useAuth()
  const router = useRouter()
  const [successMessage, setSuccessMessage] = useState(searchParams.get('message') || '')

  useEffect(() => {
    const errorParam = searchParams.get('error')
    const messageParam = searchParams.get('message')

    if (errorParam) {
      toast({
        title: 'Verification failed',
        description: errorParam,
        variant: 'destructive',
      })
    }

    if (messageParam) {
      toast({
        title: 'Success!',
        description: messageParam,
      })
    }
  }, [searchParams])

  const handleResendVerification = async () => {
    setResending(true)
    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      
      if (response.ok) {
        toast({ title: 'Email Sent', description: 'Check your inbox for a new verification link.' })
        setError(null)
      } else {
        const data = await response.json()
        toast({ title: 'Error', description: data.error || 'Failed to resend email.', variant: 'destructive' })
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Something went wrong. Please try again later.', variant: 'destructive' })
    } finally {
      setResending(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await signIn(email, password)
      
      toast({
        title: 'Welcome back!',
        description: 'Successfully signed into your account.',
      })
      
      // Get role from user_metadata (fastest, no DB hit)
      let userRole = data.user?.user_metadata?.role

      if (!userRole) {
        // Fallback to profile lookup if metadata is missing
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user?.id)
          .single()
        
        userRole = profile?.role
      }
      
      const dashboardPath = userRole === 'admin' ? '/admin' : 
                          userRole === 'doctor' ? '/doctor' : 
                          userRole === 'patient' ? '/patient' : 
                          `/${role}`
      
      router.push(dashboardPath)
    } catch (error: any) {
      console.error('Login error:', error)
      const isRateLimit = error.message?.toLowerCase().includes('rate limit')
      const isNotVerified = error.message?.toLowerCase().includes('email not confirmed') || 
                           error.message?.toLowerCase().includes('not verified')

      setError({
        message: error.message || 'Check your credentials and try again.',
        type: isRateLimit ? 'rate-limit' : isNotVerified ? 'not-verified' : 'invalid-credentials'
      })
      toast({
        title: 'Authentication failed',
        description: error.message || 'Check your credentials and try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return (
      <Card className="glass-card border-none shadow-2xl overflow-hidden p-8 text-center">
        <div className="mb-6 rounded-full bg-destructive/10 p-4 text-destructive inline-block">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <h2 className="text-2xl font-bold mb-4">
          {error.type === 'rate-limit' ? 'Too Many Attempts' : 
           error.type === 'not-verified' ? 'Email Not Verified' : 
           'Login Failed'}
        </h2>
        <p className="text-muted-foreground mb-8 text-lg">
          {error.type === 'rate-limit' 
            ? "We've received too many login attempts from you. Please wait a few minutes and try again."
            : error.type === 'not-verified'
            ? "You need to verify your email before you can log in. We've already sent a link to your inbox."
            : error.message}
        </p>
        <div className="flex flex-col gap-3">
          {error.type === 'not-verified' && (
            <Button 
              onClick={handleResendVerification} 
              className="w-full h-12 font-bold bg-primary hover:bg-primary/90"
              disabled={resending}
            >
              {resending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              Resend Verification Email
            </Button>
          )}
          <Button onClick={() => setError(null)} variant={error.type === 'not-verified' ? 'outline' : 'default'} className="w-full font-bold">
            Try Again
          </Button>
          <Button variant="outline" onClick={() => router.push('/register')} className="w-full">
            Create Account
          </Button>
          <Button variant="ghost" onClick={() => router.push('/')} className="w-full">
            Back to Home
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="glass-card border-none shadow-2xl">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-primary/10 p-3 rounded-2xl">
            <Stethoscope className="h-10 w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-3xl font-extrabold tracking-tight">CareConnect</CardTitle>
        <p className="text-muted-foreground mt-2">Sign in to your healthcare portal</p>
        {successMessage && (
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-lg text-sm font-medium">
            {successMessage}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="patient" className="w-full" onValueChange={setRole}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="patient">Patient</TabsTrigger>
            <TabsTrigger value="doctor">Doctor</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="name@example.com" 
                    className="pl-10 h-11"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-primary hover:underline font-medium">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="•••••••" 
                    className="pl-10 h-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full h-11 font-bold shadow-lg shadow-primary/20" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`
              )}
            </Button>
          </form>
        </Tabs>
        
        <div className="mt-8 text-center text-sm">
          <span className="text-muted-foreground">New to CareConnect? </span>
          <Link href="/register" className="text-primary font-bold hover:underline">
            Create an account
          </Link>
        </div>
        
        <div className="mt-6 pt-6 border-t text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            ← Back to Home
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

export default function LoginClient() {
  return (
    <Suspense fallback={
      <Card className="glass-card border-none shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <Stethoscope className="h-10 w-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight">CareConnect</CardTitle>
          <p className="text-muted-foreground mt-2">Loading...</p>
        </CardHeader>
      </Card>
    }>
      <LoginContent />
    </Suspense>
  )
}
