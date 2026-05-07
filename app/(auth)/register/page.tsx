'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Stethoscope, Mail, Lock, User, Phone, Building, Loader2, ArrowRight, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<{ message: string, type: 'user-exists' | 'rate-limit' | 'general' } | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    phone: '',
    organizationName: '',
  })
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)
  const [isVerified, setIsVerified] = useState(false)
  const { signUp, signIn, refreshProfile, profile } = useAuth()
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' })
      return
    }

    if (formData.password.length < 6) {
      toast({ title: 'Password too short', description: 'Password must be at least 6 characters.', variant: 'destructive' })
      return
    }

    setLoading(true)
    try {
      await signUp(
        formData.email,
        formData.password,
        formData.role,
        formData.firstName,
        formData.lastName,
        formData.organizationName
      )
      
      setRegisteredEmail(formData.email)
      toast({
        title: 'Account created!',
        description: 'Please check your email to verify your account.',
      })
      
      // Attempt to sign in silently so we have a session to check profile status
      try {
        await signIn(formData.email, formData.password)
      } catch (e) {
        // Sign in might fail if email confirmation is required by Supabase, 
        // but we handle the "Pending" state regardless
      }
    } catch (error: any) {
      const isUserExists = error.message?.toLowerCase().includes('already registered') || 
                           error.message?.toLowerCase().includes('already exists')
      const isRateLimit = error.message?.toLowerCase().includes('rate limit')
      
      setError({
        message: error.message || 'Something went wrong during signup.',
        type: isUserExists ? 'user-exists' : isRateLimit ? 'rate-limit' : 'general'
      })
      
      toast({
        title: 'Registration failed',
        description: error.message || 'Something went wrong during signup.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCheckStatus = async () => {
    setLoading(true)
    await refreshProfile()
    if (profile?.is_verified) {
      setIsVerified(true)
      toast({ title: 'Verified!', description: 'Your account is now active.' })
      const dashboardPath = profile.role === 'admin' ? '/admin' : profile.role === 'doctor' ? '/doctor' : '/patient'
      router.push(dashboardPath)
    } else {
      toast({ title: 'Still pending', description: 'Please check your email and click the verification link.' })
    }
    setLoading(false)
  }

  const handleResendVerification = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registeredEmail }),
      })
      
      if (response.ok) {
        toast({ title: 'Email Sent', description: 'Check your inbox for a new verification link.' })
      } else {
        const data = await response.json()
        toast({ title: 'Error', description: data.error || 'Failed to resend email.', variant: 'destructive' })
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Something went wrong.', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (registeredEmail && !isVerified) {
    return (
      <Card className="glass-card border-none shadow-2xl overflow-hidden p-8 text-center">
        <div className="mb-6 rounded-full bg-primary/10 p-4 text-primary inline-block animate-pulse">
          <Mail className="h-12 w-12" />
        </div>
        <h2 className="text-3xl font-bold mb-4 tracking-tight">Check your inbox</h2>
        <p className="text-muted-foreground mb-8 text-lg">
          We've sent a verification link to <span className="font-bold text-foreground">{registeredEmail}</span>.
          Please click the link to activate your account.
        </p>
        <div className="flex flex-col gap-4">
          <Button onClick={handleCheckStatus} className="w-full h-12 font-bold text-lg" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'I\'ve verified my email'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Didn't receive it? Check your spam folder or <button onClick={handleResendVerification} disabled={loading} className="text-primary font-bold hover:underline">Resend Email</button>
          </p>
          <div className="pt-4 border-t">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Back to Login
            </Link>
          </div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="glass-card border-none shadow-2xl overflow-hidden p-8 text-center">
        <div className="mb-6 rounded-full bg-destructive/10 p-4 text-destructive inline-block">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <h2 className="text-2xl font-bold mb-4">
          {error.type === 'user-exists' ? 'Account Already Exists' : 
           error.type === 'rate-limit' ? 'Too Many Attempts' : 
           'Registration Failed'}
        </h2>
        <p className="text-muted-foreground mb-8">
          {error.type === 'user-exists' 
            ? "It looks like you already have an account with this email address. Try signing in instead."
            : error.type === 'rate-limit'
            ? "We've received too many requests from you in a short time. Please wait a few minutes and try again."
            : error.message}
        </p>
        <div className="flex flex-col gap-3">
          {error.type === 'user-exists' ? (
            <Button onClick={() => router.push('/login')} className="w-full font-bold">
              Go to Login
            </Button>
          ) : (
            <Button onClick={() => setError(null)} className="w-full font-bold">
              Try Again
            </Button>
          )}
          <Button variant="outline" onClick={() => router.push('/')} className="w-full">
            Back to Home
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="glass-card border-none shadow-2xl overflow-hidden">
      <div className="h-2 bg-primary w-full" />
      <CardHeader className="text-center pt-8">
        <div className="flex justify-center mb-4">
          <div className="bg-primary/10 p-3 rounded-2xl">
            <Stethoscope className="h-10 w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-3xl font-extrabold tracking-tight">Join CareConnect</CardTitle>
        <p className="text-muted-foreground mt-2">Create your professional healthcare account</p>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleRegister} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input 
                id="firstName" 
                placeholder="John" 
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input 
                id="lastName" 
                placeholder="Doe" 
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required 
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative group">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                id="email" 
                type="email" 
                placeholder="you@example.com" 
                className="pl-10"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">Account Type</Label>
              <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="doctor">Doctor</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                type="tel" 
                placeholder="+1..." 
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          {formData.role === 'admin' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label htmlFor="clinic">Organization Name</Label>
              <div className="relative group">
                <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  id="clinic" 
                  placeholder="City Health Clinic" 
                  className="pl-10"
                  value={formData.organizationName}
                  onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm</Label>
              <Input 
                id="confirmPassword" 
                type="password" 
                placeholder="••••••••" 
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required 
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <input type="checkbox" id="terms" className="rounded border-gray-300 accent-primary" required />
            <label htmlFor="terms">
              I agree to the <Link href="/help" className="text-primary hover:underline">Terms of Service</Link>
            </label>
          </div>

          <Button type="submit" className="w-full h-11 font-bold shadow-lg shadow-primary/20" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Start Your Journey
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/login" className="text-primary font-bold hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
