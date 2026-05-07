'use client'

import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCcw, Home, ShieldAlert, LogOut } from 'lucide-react'
import Link from 'next/link'

interface ErrorFallbackProps {
  error?: Error & { digest?: string }
  reset?: () => void
  onResetSession?: () => void
  title?: string
  description?: string
}

export function ErrorFallback({ 
  error, 
  reset, 
  onResetSession,
  title = "Something went wrong", 
  description = "We encountered an unexpected error while processing your request. Our team has been notified." 
}: ErrorFallbackProps) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center animate-in-slide">
      <div className="mb-6 rounded-full bg-destructive/10 p-4 text-destructive">
        <ShieldAlert className="h-12 w-12" />
      </div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">{title}</h2>
      <p className="mb-8 max-w-[450px] text-muted-foreground">
        {description}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        {reset && (
          <Button onClick={() => reset()} className="gap-2">
            <RefreshCcw className="h-4 w-4" />
            Try Again
          </Button>
        )}
        {onResetSession && (
          <Button variant="destructive" onClick={() => onResetSession()} className="gap-2">
            <LogOut className="h-4 w-4" />
            Reset Session
          </Button>
        )}
        <Link href="/">
          <Button variant="outline" className="gap-2">
            <Home className="h-4 w-4" />
            Go Home
          </Button>
        </Link>
      </div>
      {error?.digest && (
        <p className="mt-8 text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
          Error ID: {error.digest}
        </p>
      )}
    </div>
  )
}

export function LoadingFallback() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center">
      <div className="relative mb-8">
        <div className="h-24 w-24 rounded-full border-4 border-primary/20" />
        <div className="absolute top-0 h-24 w-24 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <AlertCircle className="h-8 w-8 text-primary animate-pulse" />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-foreground">Syncing Clinical Data...</h3>
      <p className="text-sm text-muted-foreground">This will only take a moment.</p>
    </div>
  )
}
