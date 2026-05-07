import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, CheckCircle } from 'lucide-react'

export default function VerifyEmailPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Mail className="h-12 w-12 text-blue-600" />
        </div>
        <CardTitle className="text-2xl">Verify Your Email</CardTitle>
        <p className="text-muted-foreground">We've sent a verification link to your email</p>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <div className="bg-green-50 p-4 rounded-lg">
          <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <p className="text-green-800">Please check your inbox and click the verification link to complete your registration.</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Didn't receive the email?</p>
          <Button variant="outline" className="w-full">Resend Verification Email</Button>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="text-blue-600 hover:underline">
            Back to Login
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
