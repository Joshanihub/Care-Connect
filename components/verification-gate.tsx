'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Loader2, RefreshCcw, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'

export function VerificationGate({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { profile, refreshProfile, signOut, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)

  const handleCheckStatus = async () => {
    setLoading(true)
    try {
      await refreshProfile()
      if (profile?.is_verified) {
        toast({ title: 'Account Verified', description: 'Welcome to your clinical dashboard.' })
      } else {
        toast({ title: 'Still Pending', description: 'Please check your email for the verification link.' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to refresh status.', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      toast({ title: 'Signed out', description: 'See you again soon!' })
      
      // Force redirect immediately after successful signout
      router.push('/login')
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to sign out', variant: 'destructive' })
      
      // Still redirect even on error
      router.push('/login')
    }
  }

  if (authLoading) return null

  if (profile && !profile.is_verified) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-md p-6">
        <Card className="max-w-md w-full border-none shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="text-center pt-8">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-4 rounded-2xl animate-bounce-slow">
                <Mail className="h-12 w-12 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Email Verification Required</CardTitle>
            <p className="text-muted-foreground mt-2 px-4">
              We've sent a secure link to your email. Please verify your account to access your clinical tools.
            </p>
          </CardHeader>
          <CardContent className="p-8 space-y-4">
            <Button 
              onClick={handleCheckStatus} 
              className="w-full h-12 font-bold gap-2 text-lg" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <RefreshCcw className="h-5 w-5" />
                  I've Verified My Email
                </>
              )}
            </Button>
            
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 gap-2" onClick={() => window.location.reload()}>
                Refresh Page
              </Button>
              <Button variant="ghost" className="flex-1 gap-2 text-destructive hover:bg-destructive/10" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground pt-4 border-t">
              Didn't receive the email? Check your spam or contact support.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
