'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Stethoscope } from 'lucide-react'
import { SmartLogin } from '@/components/auth/smart-login'

function LoginContent() {
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') || undefined

  return (
    <div className="w-full max-w-md mx-auto">
      <SmartLogin redirectTo={redirectTo} />
    </div>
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
