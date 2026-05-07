'use client'

import { ErrorFallback } from '@/components/error-fallback'
import { useEffect } from 'react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
      <ErrorFallback 
        error={error} 
        reset={reset} 
        title="Dashboard Sync Failed"
        description="We couldn't synchronize your clinical dashboard. This might be due to a temporary connection issue or a security timeout."
      />
    </div>
  )
}
