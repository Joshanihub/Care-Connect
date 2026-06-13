'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SessionPersistence } from '@/lib/session-persistence'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { Stethoscope, User, Lock, Mail, Clock } from 'lucide-react'
import Link from 'next/link'

interface SmartLoginProps {
  redirectTo?: string
}

export function SmartLogin({ redirectTo }: SmartLoginProps) {
  const router = useRouter()
  const { signIn, profile } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [rememberedUser, setRememberedUser] = useState<any>(null)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [verificationRequiredEmail, setVerificationRequiredEmail] = useState<string | null>(null)
  const [verificationErrorMessage, setVerificationErrorMessage] = useState<string | null>(null)
  const [loginErrorMessage, setLoginErrorMessage] = useState<string | null>(null)
  const [resendLoading, setResendLoading] = useState(false)
  const [timeSinceLastSession, setTimeSinceLastSession] = useState('')

  useEffect(() => {
    // Check for remembered user on component mount
    const checkRememberedUser = async () => {
      const autoSignInResult = await SessionPersistence.attemptAutoSignIn()

      if (autoSignInResult.success) {
        // User is already signed in, redirect them
        toast({
          title: 'Welcome back!',
          description: `Signed in as ${autoSignInResult.user?.name || autoSignInResult.user?.email}`,
        })
        router.push(redirectTo || getDashboardPath(autoSignInResult.user?.role))
        return
      }

      if (autoSignInResult.needsPassword && autoSignInResult.user) {
        // User was remembered but needs to sign in again
        setRememberedUser(autoSignInResult.user)
        setEmail(autoSignInResult.user.email)
        setTimeSinceLastSession(SessionPersistence.getTimeSinceLastSession())
        setShowPasswordForm(true)
      }
    }

    checkRememberedUser()
  }, [router, redirectTo])

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setLoading(true)
    setVerificationRequiredEmail(null)
    setVerificationErrorMessage(null)
    setLoginErrorMessage(null)

    try {
      const result = await signIn(email, password)

      if (result.user) {
        toast({
          title: 'Welcome back!',
          description: 'Successfully signed in to your account',
        })

        // Clear remembered user if signing in as different user
        if (rememberedUser && rememberedUser.email !== email) {
          console.log('SmartLogin: Clearing remembered user - different email detected')
          SessionPersistence.clearRememberedUser()
        }

        // Get role-based dashboard path
        const userRole = profile?.role || 'patient'
        const dashboardPath = userRole === 'admin' ? '/admin' :
                           userRole === 'doctor' ? '/doctor' :
                           userRole === 'nurse' ? '/nurse' :
                           userRole === 'pharmacist' ? '/pharmacist' :
                           userRole === 'lab_technician' ? '/lab-technician' :
                           '/patient'

        // Wait a moment for auth context to update, then redirect
        setTimeout(() => {
          router.push(redirectTo || dashboardPath)
        }, 500)
      }
    } catch (error: any) {
      const message = error?.message || 'Please check your credentials'
      const normalizedMessage = String(message).toLowerCase()

      if (error?.name === 'EmailNotVerified' || normalizedMessage.includes('email not confirmed') || normalizedMessage.includes('email not verified')) {
        setVerificationRequiredEmail(email)
        setVerificationErrorMessage(message)
        toast({
          title: 'Email not confirmed',
          description: 'Please verify your email before signing in. You can resend the verification link below.',
          variant: 'destructive'
        })
      } else {
        setLoginErrorMessage(message)
        toast({
          title: 'Sign in failed',
          description: message,
          variant: 'destructive'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDifferentUser = () => {
    setRememberedUser(null)
    setEmail('')
    setPassword('')
    setShowPasswordForm(false)
    setVerificationRequiredEmail(null)
    setVerificationErrorMessage(null)
    setLoginErrorMessage(null)
  }

  const handleResendVerification = async () => {
    if (!verificationRequiredEmail) return

    setResendLoading(true)
    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verificationRequiredEmail }),
      })

      if (response.ok) {
        toast({
          title: 'Verification email resent',
          description: 'Check your inbox for a new verification link.',
        })
      } else {
        const data = await response.json()
        toast({
          title: 'Resend failed',
          description: data.error || 'Unable to resend verification email.',
          variant: 'destructive',
        })
      }
    } catch (err) {
      toast({
        title: 'Resend failed',
        description: 'Something went wrong while resending the email.',
        variant: 'destructive',
      })
    } finally {
      setResendLoading(false)
    }
  }

  const getDashboardPath = (role?: string) => {
    switch (role) {
      case 'patient': return '/patient'
      case 'doctor': return '/doctor'
      case 'nurse': return '/nurse'
      case 'pharmacist': return '/pharmacist'
      case 'lab_technician': return '/lab-technician'
      case 'admin':
      case 'superadmin': return '/admin'
      default: return '/dashboard'
    }
  }

  // If no remembered user, show regular login
  if (!rememberedUser) {
    return (
      <Card className="w-full max-w-md border-none shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Stethoscope className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl">Sign In</CardTitle>
          <p className="text-sm text-muted-foreground">Welcome back to CareConnect</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  autoFocus
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            {loginErrorMessage && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                {loginErrorMessage}
              </div>
            )}
          </form>

          {verificationRequiredEmail && (
            <div className="rounded-3xl border border-yellow-200 bg-yellow-50 p-6 shadow-sm text-sm text-yellow-900">
              <div className="mb-4 flex items-start gap-3">
                <div className="mt-1 h-10 w-10 rounded-3xl bg-yellow-100 text-yellow-800 grid place-items-center">
                  !
                </div>
                <div>
                  <h3 className="text-base font-semibold text-yellow-950">Email verification required</h3>
                  <p className="mt-1 text-sm text-yellow-900/90">
                    Your email <span className="font-semibold">{verificationRequiredEmail}</span> is not verified yet.
                    Please check your inbox for the verification link or resend it below.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleResendVerification}
                disabled={resendLoading || loading}
                className="w-full"
              >
                {resendLoading ? 'Resending...' : 'Resend verification email'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  // Show remembered user interface
  if (rememberedUser && !showPasswordForm) {
    return (
      <Card className="w-full max-w-md border-none shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto mb-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={rememberedUser.avatar} alt={rememberedUser.name} />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {rememberedUser.name?.charAt(0) || rememberedUser.email?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-2xl">Welcome Back!</CardTitle>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last seen {timeSinceLastSession}</span>
          </div>
          {rememberedUser.name && (
            <p className="font-medium text-foreground">{rememberedUser.name}</p>
          )}
          <p className="text-sm text-muted-foreground">{rememberedUser.email}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-blue-700">
              <User className="h-5 w-5" />
              <span className="font-medium">Recognized User</span>
            </div>
            <p className="text-sm text-blue-600">
              We remember you! Click below to continue to your account.
            </p>
          </div>

          <Button
            onClick={() => setShowPasswordForm(true)}
            className="w-full"
            size="lg"
          >
            <Lock className="mr-2 h-4 w-4" />
            Continue as {rememberedUser.name?.split(' ')[0] || 'User'}
          </Button>

          <div className="text-center space-y-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleDifferentUser}
              className="w-full"
            >
              Sign in as different user
            </Button>

            <div className="text-xs text-muted-foreground">
              Don't have an account?
              <Link href="/register" className="text-primary hover:underline ml-1">
                Create account
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md border-none shadow-2xl">
      <CardHeader className="text-center pb-6">
        <div className="mx-auto mb-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={rememberedUser.avatar} alt={rememberedUser.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-lg">
              {rememberedUser.name?.charAt(0) || rememberedUser.email?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
        <CardTitle className="text-2xl">Welcome Back!</CardTitle>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>Last seen {timeSinceLastSession}</span>
        </div>
        {rememberedUser.name && (
          <p className="font-medium text-foreground">{rememberedUser.name}</p>
        )}
        <p className="text-sm text-muted-foreground">{rememberedUser.email}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
                autoFocus
                disabled
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
          {loginErrorMessage && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {loginErrorMessage}
            </div>
          )}
        </form>

        {verificationRequiredEmail && (
          <div className="rounded-3xl border border-yellow-200 bg-yellow-50 p-6 shadow-sm text-sm text-yellow-900">
            <div className="mb-4 flex items-start gap-3">
              <div className="mt-1 h-10 w-10 rounded-3xl bg-yellow-100 text-yellow-800 grid place-items-center">
                !
              </div>
              <div>
                <h3 className="text-base font-semibold text-yellow-950">Email verification required</h3>
                <p className="mt-2 text-sm text-yellow-900/90">
                  Your email <span className="font-semibold">{verificationRequiredEmail}</span> is not verified yet.
                  Please check your inbox for the verification link or resend it below.
                </p>
              </div>
            </div>
            {verificationErrorMessage && (
              <p className="mb-4 rounded-xl bg-yellow-100 p-3 text-sm text-yellow-950">
                {verificationErrorMessage}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleResendVerification}
              disabled={resendLoading || loading}
              className="w-full"
            >
              {resendLoading ? 'Resending...' : 'Resend verification email'}
            </Button>
          </div>
        )}

        <div className="text-center space-y-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleDifferentUser}
            className="w-full"
          >
            Sign in as different user
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
